-- ============================================================
-- Script: 007_sistema_lealtad.sql
-- Sprint: Fidelización Premium — Sistema Escalable (Mejorado)
-- ============================================================

-- 1. Crear ENUM para los tipos de descuento (para evitar datos sucios)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'descuento_tipo') THEN
        CREATE TYPE descuento_tipo AS ENUM ('fidelidad', 'cumpleanos', 'promocion', 'cupon', 'manual');
    END IF;
END$$;

-- 2. Agregar columnas de descuento y auditoría a la tabla `pagos`
ALTER TABLE public.pagos
  ADD COLUMN IF NOT EXISTS monto_descuento      NUMERIC       NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS porcentaje_descuento NUMERIC       NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tipo_descuento       descuento_tipo,
  ADD COLUMN IF NOT EXISTS detalles_descuento    JSONB,
  ADD COLUMN IF NOT EXISTS visita_numero        INT           NOT NULL DEFAULT 1;

COMMENT ON COLUMN public.pagos.monto_descuento      IS 'Cuánto dinero exacto fue descontado en este pago.';
COMMENT ON COLUMN public.pagos.porcentaje_descuento IS 'Porcentaje del descuento aplicado (ej: 50). Útil para reportes.';
COMMENT ON COLUMN public.pagos.tipo_descuento       IS 'Identificador estandarizado del tipo de beneficio.';
COMMENT ON COLUMN public.pagos.detalles_descuento   IS 'JSON de auditoría con contexto del descuento aplicado.';
COMMENT ON COLUMN public.pagos.visita_numero        IS 'Número histórico de visita pagada del cliente al momento de este pago.';

-- ============================================================
-- 3. RPC: Obtener estado de lealtad de un cliente
-- Retorna: total_visitas (históricas), visita_actual (la siguiente),
--          aplica_beneficio (si la próxima visita tiene 50% off),
--          faltan (cuántas le faltan para el beneficio)
-- ============================================================
CREATE OR REPLACE FUNCTION public.rpc_obtener_estado_lealtad(p_cliente_id UUID)
RETURNS TABLE (
    total_visitas_pagadas INT,
    visita_numero_siguiente INT,
    aplica_beneficio BOOLEAN,
    faltan_para_beneficio INT
) AS $$
DECLARE
    v_total INT;
    v_visita_actual INT;
BEGIN
    -- Contar visitas reales (pagos válidos asociados a citas)
    SELECT COUNT(*)::INT INTO v_total
    FROM public.pagos
    WHERE cliente_id = p_cliente_id
      AND anulado = false
      AND monto_total > 0
      AND cita_id IS NOT NULL;

    -- Trabajamos la lógica en base a la visita que el cliente está haciendo hoy
    v_visita_actual := v_total + 1;

    RETURN QUERY SELECT
        v_total,
        v_visita_actual,
        (v_visita_actual % 10 = 0), -- Si la visita actual es múltiplo de 10, aplica beneficio
        CASE 
            WHEN v_visita_actual % 10 = 0 THEN 0 
            ELSE 10 - (v_visita_actual % 10) 
        END;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.rpc_obtener_estado_lealtad IS 'Retorna el estado de lealtad: visitas pagadas reales, si esta visita aplica descuento, y cuántas faltan.';

-- ============================================================
-- 4. Actualizar RPC de cobro para soportar datos de fidelidad
-- ============================================================

-- Eliminar versiones anteriores para evitar el error de ambigüedad (function is not unique)
DROP FUNCTION IF EXISTS public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID);
DROP FUNCTION IF EXISTS public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB, INT);
DROP FUNCTION IF EXISTS public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB);

CREATE OR REPLACE FUNCTION public.rpc_completar_y_cobrar_cita(
    p_cita_id          UUID,
    p_caja_id          UUID,
    p_monto            NUMERIC,
    p_metodo           metodo_pago,
    p_notas            TEXT,
    p_usuario_id       UUID,
    -- Nuevos parámetros de fidelidad (opcionales)
    p_monto_descuento      NUMERIC         DEFAULT 0,
    p_porcentaje_descuento NUMERIC         DEFAULT 0,
    p_tipo_descuento       descuento_tipo  DEFAULT NULL,
    p_detalles_descuento   JSONB           DEFAULT NULL
) RETURNS UUID AS $$
DECLARE
    v_estado_pago_actual estado_pago_cita;
    v_cliente_id UUID;
    v_estado_caja estado_caja;
    v_pago_id UUID;
    v_total_estimado NUMERIC;
    v_visita_numero INT;
BEGIN
    -- 1. Obtener la cita y verificar estado de pago
    SELECT estado_pago, cliente_id, total_estimado 
    INTO v_estado_pago_actual, v_cliente_id, v_total_estimado
    FROM public.citas
    WHERE id = p_cita_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La cita especificada no existe.';
    END IF;

    IF v_estado_pago_actual = 'pagada' THEN
        RAISE EXCEPTION 'La cita ya se encuentra pagada. No se puede cobrar dos veces.';
    END IF;

    -- Validaciones de seguridad para descuentos y montos
    IF p_monto < 0 THEN
        RAISE EXCEPTION 'El monto cobrado no puede ser negativo.';
    END IF;

    IF p_porcentaje_descuento < 0 OR p_porcentaje_descuento > 100 THEN
        RAISE EXCEPTION 'El porcentaje de descuento debe estar entre 0 y 100.';
    END IF;

    IF p_monto_descuento < 0 THEN
        RAISE EXCEPTION 'El monto de descuento no puede ser negativo.';
    END IF;

    IF p_monto_descuento > v_total_estimado THEN
        RAISE EXCEPTION 'El monto de descuento no puede ser mayor al total de la cita.';
    END IF;

    IF (p_monto + p_monto_descuento) <> v_total_estimado THEN
        RAISE EXCEPTION 'Discrepancia matemática: El monto cobrado más el descuento no coincide con el total estimado de la cita.';
    END IF;

    -- 2. Verificar que la caja especificada está abierta
    SELECT estado INTO v_estado_caja
    FROM public.cajas
    WHERE id = p_caja_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La caja especificada no existe.';
    END IF;

    IF v_estado_caja = 'cerrada' THEN
        RAISE EXCEPTION 'No se puede registrar el pago porque la caja se encuentra cerrada.';
    END IF;

    -- 3. Actualizar la cita a Completada
    -- Nota: NO actualizamos estado_pago aquí para evitar conflictos con el trigger
    -- que se encarga de cambiar estado_pago a 'pagada' cuando se inserta el pago.
    UPDATE public.citas
    SET estado = 'completada'
    WHERE id = p_cita_id;

    -- 4. Calcular la visita en el backend para máxima seguridad
    SELECT COUNT(*)::INT + 1 INTO v_visita_numero
    FROM public.pagos
    WHERE cliente_id = v_cliente_id
      AND anulado = false
      AND monto_total > 0
      AND cita_id IS NOT NULL;

    -- 5. Insertar el Pago con datos de fidelidad
    INSERT INTO public.pagos (
        cita_id, cliente_id, monto_total, creado_por,
        monto_descuento, porcentaje_descuento, tipo_descuento, detalles_descuento, visita_numero
    ) VALUES (
        p_cita_id, v_cliente_id, p_monto, p_usuario_id,
        p_monto_descuento, p_porcentaje_descuento, p_tipo_descuento, p_detalles_descuento, v_visita_numero
    ) RETURNING id INTO v_pago_id;

    -- 6. Insertar la Transacción de Caja (por el monto real cobrado)
    INSERT INTO public.transacciones_caja (
        caja_id, pago_id, tipo, categoria, monto, metodo, notas, creado_por
    ) VALUES (
        p_caja_id, v_pago_id, 'ingreso', 'pago_cita', p_monto, p_metodo, p_notas, p_usuario_id
    );

    RETURN v_pago_id;
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB) IS 'Registra pago con auditoría fuerte de descuentos y validaciones matemáticas.';
