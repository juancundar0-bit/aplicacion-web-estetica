-- =====================================================================
-- Script: 009_habilitar_rls_y_politicas.sql (Corregida y Transaccional)
-- Propósito: Contención y corrección integral de seguridad (RLS,
--            privilegios mínimos, RPCs, vista y anti-escalamiento)
--            para Vanessa Spa Admin.
-- IMPORTANTE: Ejecutar primero respaldo completo y validar en entorno
--             aislado antes de aplicar en producción.
-- =====================================================================

BEGIN;

-- 1. Función auxiliar segura para verificar si el usuario autenticado
--    pertenece a public.perfiles.
--    SECURITY DEFINER + search_path fijo = public para evitar recursión e inyección.
CREATE OR REPLACE FUNCTION public.es_administrador()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
     AND EXISTS (
       SELECT 1
       FROM public.perfiles p
       WHERE p.id = auth.uid()
     );
$$;

REVOKE ALL ON FUNCTION public.es_administrador() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.es_administrador() TO authenticated;

-- 2. Endurecer esquema public, event trigger rls_auto_enable y funciones trigger
REVOKE CREATE ON SCHEMA public FROM PUBLIC, anon, authenticated;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
        WHERE n.nspname = 'public' AND p.proname = 'rls_auto_enable'
    ) THEN
        REVOKE ALL ON FUNCTION public.rls_auto_enable() FROM PUBLIC, anon, authenticated;
    END IF;
END $$;

ALTER FUNCTION public.fn_actualizar_timestamp() SET search_path = public;
ALTER FUNCTION public.fn_clientes_generar_nombre_busqueda() SET search_path = public;
ALTER FUNCTION public.check_caja_abierta() SET search_path = public;
ALTER FUNCTION public.update_cita_estado_pago() SET search_path = public;
ALTER FUNCTION public.prevent_delete_finanzas() SET search_path = public;

-- 3. Eliminar política permisiva heredada en public.clientes (y limpiar políticas previas)
DROP POLICY IF EXISTS "Permitir todo a usuarios autenticados" ON public.clientes;

-- 4. Habilitar RLS en todas las tablas del esquema público
ALTER TABLE public.perfiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas_servicios    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cajas              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones_caja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracion      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabajadores       ENABLE ROW LEVEL SECURITY;

-- 5. Revocar TODOS los privilegios previos de PUBLIC, anon y authenticated
--    antes de otorgar únicamente los mínimos necesarios.
REVOKE ALL ON TABLE
  public.perfiles, public.clientes, public.servicios,
  public.citas, public.citas_servicios, public.cajas,
  public.pagos, public.transacciones_caja, public.configuracion,
  public.trabajadores
FROM PUBLIC, anon, authenticated;

-- Privilegios mínimos sobre tablas (sin INSERT/DELETE en perfiles para evitar auto-escalamiento;
-- UPDATE en perfiles restringido únicamente a la columna nombre_completo)
GRANT SELECT ON TABLE public.perfiles TO authenticated;
GRANT UPDATE (nombre_completo) ON TABLE public.perfiles TO authenticated;

GRANT SELECT, INSERT, UPDATE ON TABLE
  public.clientes, public.cajas, public.pagos,
  public.transacciones_caja, public.configuracion, public.trabajadores
TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.servicios, public.citas, public.citas_servicios
TO authenticated;

-- 6. Políticas RLS para public.perfiles (solo lectura y actualización propia de nombre_completo)
DROP POLICY IF EXISTS "perfiles_select_propio" ON public.perfiles;
CREATE POLICY "perfiles_select_propio"
  ON public.perfiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "perfiles_update_propio" ON public.perfiles;
CREATE POLICY "perfiles_update_propio"
  ON public.perfiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 7. Políticas RLS para tablas operativas (exclusivas para public.es_administrador())

-- 7.1 clientes
DROP POLICY IF EXISTS "clientes_admin_select" ON public.clientes;
CREATE POLICY "clientes_admin_select" ON public.clientes FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "clientes_admin_insert" ON public.clientes;
CREATE POLICY "clientes_admin_insert" ON public.clientes FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "clientes_admin_update" ON public.clientes;
CREATE POLICY "clientes_admin_update" ON public.clientes FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 7.2 servicios
DROP POLICY IF EXISTS "servicios_admin_select" ON public.servicios;
CREATE POLICY "servicios_admin_select" ON public.servicios FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_insert" ON public.servicios;
CREATE POLICY "servicios_admin_insert" ON public.servicios FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_update" ON public.servicios;
CREATE POLICY "servicios_admin_update" ON public.servicios FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_delete" ON public.servicios;
CREATE POLICY "servicios_admin_delete" ON public.servicios FOR DELETE TO authenticated USING (public.es_administrador());

-- 7.3 citas
DROP POLICY IF EXISTS "citas_admin_select" ON public.citas;
CREATE POLICY "citas_admin_select" ON public.citas FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_insert" ON public.citas;
CREATE POLICY "citas_admin_insert" ON public.citas FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_update" ON public.citas;
CREATE POLICY "citas_admin_update" ON public.citas FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_delete" ON public.citas;
CREATE POLICY "citas_admin_delete" ON public.citas FOR DELETE TO authenticated USING (public.es_administrador());

-- 7.4 citas_servicios
DROP POLICY IF EXISTS "citas_servicios_admin_select" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_select" ON public.citas_servicios FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_insert" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_insert" ON public.citas_servicios FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_update" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_update" ON public.citas_servicios FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_delete" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_delete" ON public.citas_servicios FOR DELETE TO authenticated USING (public.es_administrador());

-- 7.5 cajas
DROP POLICY IF EXISTS "cajas_admin_select" ON public.cajas;
CREATE POLICY "cajas_admin_select" ON public.cajas FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "cajas_admin_insert" ON public.cajas;
CREATE POLICY "cajas_admin_insert" ON public.cajas FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "cajas_admin_update" ON public.cajas;
CREATE POLICY "cajas_admin_update" ON public.cajas FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 7.6 pagos
DROP POLICY IF EXISTS "pagos_admin_select" ON public.pagos;
CREATE POLICY "pagos_admin_select" ON public.pagos FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "pagos_admin_insert" ON public.pagos;
CREATE POLICY "pagos_admin_insert" ON public.pagos FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "pagos_admin_update" ON public.pagos;
CREATE POLICY "pagos_admin_update" ON public.pagos FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 7.7 transacciones_caja
DROP POLICY IF EXISTS "transacciones_caja_admin_select" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_select" ON public.transacciones_caja FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "transacciones_caja_admin_insert" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_insert" ON public.transacciones_caja FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "transacciones_caja_admin_update" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_update" ON public.transacciones_caja FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 7.8 configuracion
DROP POLICY IF EXISTS "configuracion_admin_select" ON public.configuracion;
CREATE POLICY "configuracion_admin_select" ON public.configuracion FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "configuracion_admin_insert" ON public.configuracion;
CREATE POLICY "configuracion_admin_insert" ON public.configuracion FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "configuracion_admin_update" ON public.configuracion;
CREATE POLICY "configuracion_admin_update" ON public.configuracion FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 7.9 trabajadores
DROP POLICY IF EXISTS "trabajadores_admin_select" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_select" ON public.trabajadores FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "trabajadores_admin_insert" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_insert" ON public.trabajadores FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "trabajadores_admin_update" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_update" ON public.trabajadores FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 8. Configurar vista_caja_periodos con security_invoker = true (PostgreSQL 15+)
--    para que respete las políticas RLS de transacciones_caja.
ALTER VIEW public.vista_caja_periodos SET (security_invoker = true);
REVOKE ALL ON public.vista_caja_periodos FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.vista_caja_periodos TO authenticated;

-- 9. Reforzar funciones RPC con verificación explícita de es_administrador()
--    y search_path = public, revocando ejecución pública/anónima.

CREATE OR REPLACE FUNCTION public.rpc_obtener_estado_lealtad(p_cliente_id UUID)
RETURNS TABLE (
    total_visitas_pagadas INT,
    visita_numero_siguiente INT,
    aplica_beneficio BOOLEAN,
    faltan_para_beneficio INT
)
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v_total INT;
    v_visita_actual INT;
BEGIN
    IF NOT public.es_administrador() THEN
        RAISE EXCEPTION 'Acceso denegado: se requiere perfil de administrador.';
    END IF;

    SELECT COUNT(*)::INT INTO v_total
    FROM public.pagos
    WHERE cliente_id = p_cliente_id
      AND anulado = false
      AND monto_total > 0
      AND cita_id IS NOT NULL;

    v_visita_actual := v_total + 1;

    RETURN QUERY SELECT
        v_total,
        v_visita_actual,
        (v_visita_actual % 10 = 0),
        CASE WHEN v_visita_actual % 10 = 0 THEN 0 ELSE 10 - (v_visita_actual % 10) END;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_resumen_trabajador(
    p_trabajador_id UUID,
    p_fecha_inicio DATE DEFAULT NULL,
    p_fecha_fin DATE DEFAULT NULL
)
RETURNS TABLE (
    clientes_atendidos INT,
    servicios_realizados INT,
    ventas_servicios NUMERIC,
    ventas_productos NUMERIC,
    adelantos NUMERIC
)
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NOT public.es_administrador() THEN
        RAISE EXCEPTION 'Acceso denegado: se requiere perfil de administrador.';
    END IF;

    RETURN QUERY
    SELECT
        (SELECT COUNT(DISTINCT c.cliente_id)::INT
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)),
        (SELECT COUNT(cs.servicio_id)::INT
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)),
        (SELECT COALESCE(SUM(cs.precio_cobrado), 0)::NUMERIC
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)),
        0::NUMERIC,
        (SELECT COALESCE(SUM(tc.monto), 0)::NUMERIC
         FROM public.transacciones_caja tc
         WHERE tc.trabajador_id = p_trabajador_id
           AND tc.tipo = 'egreso'
           AND tc.categoria = 'adelanto_nomina'
           AND tc.anulado = FALSE
           AND (p_fecha_inicio IS NULL OR DATE(tc.fecha) >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR DATE(tc.fecha) <= p_fecha_fin));
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_historial_actividad_trabajador(
    p_trabajador_id UUID,
    p_fecha_inicio DATE DEFAULT NULL,
    p_fecha_fin DATE DEFAULT NULL
)
RETURNS TABLE (
    tipo_actividad TEXT,
    fecha TIMESTAMPTZ,
    descripcion TEXT,
    monto NUMERIC,
    cliente_nombre TEXT
)
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
    IF NOT public.es_administrador() THEN
        RAISE EXCEPTION 'Acceso denegado: se requiere perfil de administrador.';
    END IF;

    RETURN QUERY
    SELECT
        'servicio'::TEXT AS tipo_actividad,
        c.fecha::TIMESTAMPTZ + c.hora_inicio::INTERVAL AS fecha,
        s.nombre::TEXT AS descripcion,
        cs.precio_cobrado AS monto,
        (cli.nombre || ' ' || cli.apellidos)::TEXT AS cliente_nombre
    FROM public.citas_servicios cs
    JOIN public.citas c ON cs.cita_id = c.id
    JOIN public.servicios s ON cs.servicio_id = s.id
    JOIN public.clientes cli ON c.cliente_id = cli.id
    WHERE cs.trabajador_id = p_trabajador_id
      AND c.estado_pago = 'pagada'
      AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
      AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)
    UNION ALL
    SELECT
        'adelanto'::TEXT AS tipo_actividad,
        tc.fecha AS fecha,
        tc.notas::TEXT AS descripcion,
        tc.monto AS monto,
        NULL::TEXT AS cliente_nombre
    FROM public.transacciones_caja tc
    WHERE tc.trabajador_id = p_trabajador_id
      AND tc.tipo = 'egreso'
      AND tc.categoria = 'adelanto_nomina'
      AND tc.anulado = FALSE
      AND (p_fecha_inicio IS NULL OR DATE(tc.fecha) >= p_fecha_inicio)
      AND (p_fecha_fin IS NULL OR DATE(tc.fecha) <= p_fecha_fin)
    ORDER BY fecha DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.rpc_completar_y_cobrar_cita(
    p_cita_id              UUID,
    p_caja_id              UUID,
    p_monto                NUMERIC,
    p_metodo               metodo_pago,
    p_notas                TEXT,
    p_usuario_id           UUID,
    p_monto_descuento      NUMERIC         DEFAULT 0,
    p_porcentaje_descuento NUMERIC         DEFAULT 0,
    p_tipo_descuento       descuento_tipo  DEFAULT NULL,
    p_detalles_descuento   JSONB           DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
    v_estado_pago_actual estado_pago_cita;
    v_cliente_id UUID;
    v_estado_caja estado_caja;
    v_pago_id UUID;
    v_total_estimado NUMERIC;
    v_visita_numero INT;
    v_usuario_efectivo UUID;
BEGIN
    IF NOT public.es_administrador() THEN
        RAISE EXCEPTION 'Acceso denegado: se requiere perfil de administrador.';
    END IF;

    v_usuario_efectivo := auth.uid();
    IF p_usuario_id IS NOT NULL AND p_usuario_id IS DISTINCT FROM v_usuario_efectivo THEN
        RAISE EXCEPTION 'Acceso denegado: el identificador de usuario no coincide con la sesión autenticada.';
    END IF;

    SELECT estado_pago, cliente_id, total_estimado
    INTO v_estado_pago_actual, v_cliente_id, v_total_estimado
    FROM public.citas
    WHERE id = p_cita_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'La cita especificada no existe.';
    END IF;

    IF v_estado_pago_actual = 'pagada' THEN
        RAISE EXCEPTION 'La cita ya se encuentra pagada. No se puede cobrar dos veces.';
    END IF;

    IF p_cita_id IS NULL OR p_caja_id IS NULL OR p_monto IS NULL OR p_metodo IS NULL
       OR p_monto_descuento IS NULL OR p_porcentaje_descuento IS NULL THEN
        RAISE EXCEPTION 'Parámetros obligatorios nulos en el cobro de cita.';
    END IF;

    IF p_monto < 0 OR p_porcentaje_descuento < 0 OR p_porcentaje_descuento > 100 OR p_monto_descuento < 0 THEN
        RAISE EXCEPTION 'Valores de monto o descuento inválidos.';
    END IF;

    IF p_monto_descuento > v_total_estimado THEN
        RAISE EXCEPTION 'El monto de descuento no puede ser mayor al total de la cita.';
    END IF;

    IF (p_monto + p_monto_descuento) <> v_total_estimado THEN
        RAISE EXCEPTION 'Discrepancia matemática: El monto cobrado más el descuento no coincide con el total estimado de la cita.';
    END IF;

    SELECT estado INTO v_estado_caja FROM public.cajas WHERE id = p_caja_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'La caja especificada no existe.'; END IF;
    IF v_estado_caja = 'cerrada' THEN RAISE EXCEPTION 'No se puede registrar el pago porque la caja se encuentra cerrada.'; END IF;

    UPDATE public.citas SET estado = 'completada' WHERE id = p_cita_id;

    SELECT COUNT(*)::INT + 1 INTO v_visita_numero
    FROM public.pagos
    WHERE cliente_id = v_cliente_id AND anulado = false AND monto_total > 0 AND cita_id IS NOT NULL;

    INSERT INTO public.pagos (
        cita_id, cliente_id, monto_total, creado_por,
        monto_descuento, porcentaje_descuento, tipo_descuento, detalles_descuento, visita_numero
    ) VALUES (
        p_cita_id, v_cliente_id, p_monto, v_usuario_efectivo,
        p_monto_descuento, p_porcentaje_descuento, p_tipo_descuento, p_detalles_descuento, v_visita_numero
    ) RETURNING id INTO v_pago_id;

    INSERT INTO public.transacciones_caja (
        caja_id, pago_id, tipo, categoria, monto, metodo, notas, creado_por
    ) VALUES (
        p_caja_id, v_pago_id, 'ingreso', 'pago_cita', p_monto, p_metodo, p_notas, v_usuario_efectivo
    );

    RETURN v_pago_id;
END;
$$;

-- 9.5 Endurecer public.obtener_resumen_financiero(timestamptz, timestamptz)
--     Convertida a SECURITY INVOKER + verificación es_administrador() + search_path fijo.
--     Se conserva la firma, tipos de retorno y fórmula SUM/CASE original entre fechas.
CREATE OR REPLACE FUNCTION public.obtener_resumen_financiero(
    p_fecha_inicio TIMESTAMPTZ,
    p_fecha_fin TIMESTAMPTZ
)
RETURNS TABLE (
    total_ingresos NUMERIC,
    total_egresos NUMERIC,
    ganancia_neta NUMERIC
)
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
    IF NOT public.es_administrador() THEN
        RAISE EXCEPTION 'Acceso denegado: se requiere perfil de administrador.';
    END IF;

    IF p_fecha_inicio IS NULL OR p_fecha_fin IS NULL THEN
        RAISE EXCEPTION 'Las fechas de inicio y fin son obligatorias.';
    END IF;

    RETURN QUERY
    SELECT
        COALESCE(SUM(CASE WHEN t.tipo = 'ingreso' THEN t.monto ELSE 0 END), 0)::NUMERIC AS total_ingresos,
        COALESCE(SUM(CASE WHEN t.tipo = 'egreso' THEN t.monto ELSE 0 END), 0)::NUMERIC AS total_egresos,
        (
            COALESCE(SUM(CASE WHEN t.tipo = 'ingreso' THEN t.monto ELSE 0 END), 0) -
            COALESCE(SUM(CASE WHEN t.tipo = 'egreso' THEN t.monto ELSE 0 END), 0)
        )::NUMERIC AS ganancia_neta
    FROM public.transacciones_caja t
    WHERE t.fecha >= p_fecha_inicio
      AND t.fecha <= p_fecha_fin;
END;
$$;

REVOKE ALL ON FUNCTION public.obtener_resumen_financiero(TIMESTAMPTZ, TIMESTAMPTZ) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.obtener_resumen_financiero(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_obtener_estado_lealtad(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_obtener_estado_lealtad(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_resumen_trabajador(UUID, DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_resumen_trabajador(UUID, DATE, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_historial_actividad_trabajador(UUID, DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_historial_actividad_trabajador(UUID, DATE, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB) TO authenticated;

-- 10. Verificación atómica posterior antes de confirmar la transacción
DO $$
DECLARE
    v_sin_rls INT;
    v_politica_vieja INT;
BEGIN
    SELECT COUNT(*) INTO v_sin_rls
    FROM pg_tables
    WHERE schemaname = 'public'
      AND tablename IN ('perfiles','clientes','servicios','citas','citas_servicios','cajas','pagos','transacciones_caja','configuracion','trabajadores')
      AND rowsecurity = false;

    IF v_sin_rls > 0 THEN
        RAISE EXCEPTION 'Fallo de verificación: % tablas siguen sin RLS habilitado.', v_sin_rls;
    END IF;

    SELECT COUNT(*) INTO v_politica_vieja
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'clientes'
      AND policyname = 'Permitir todo a usuarios autenticados';

    IF v_politica_vieja > 0 THEN
        RAISE EXCEPTION 'Fallo de verificación: la política permisiva antigua sigue presente.';
    END IF;
END $$;

COMMIT;
