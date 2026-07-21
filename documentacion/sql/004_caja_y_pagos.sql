-- ============================================================
-- Script: 004_caja_y_pagos.sql
-- Descripción: Tablas para el Control de Caja y Pagos (Sprint 6)
-- Sprint: 6 - Control de Caja
-- ============================================================
-- INSTRUCCIONES:
-- Ejecutar este script en el Editor SQL de Supabase.
-- Requiere las tablas previas 'perfiles' (001), 'clientes' (002) y 'citas' (003).
-- ============================================================

-- ============================================================
-- 1. TIPOS ENUMERADOS (Idempotentes)
-- ============================================================
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_caja') THEN
        CREATE TYPE estado_caja AS ENUM ('abierta', 'cerrada');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'metodo_pago') THEN
        CREATE TYPE metodo_pago AS ENUM ('efectivo', 'transferencia', 'tarjeta', 'nequi', 'daviplata', 'otro');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tipo_transaccion') THEN
        CREATE TYPE tipo_transaccion AS ENUM ('ingreso', 'egreso');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_pago_cita') THEN
        CREATE TYPE estado_pago_cita AS ENUM ('pendiente', 'parcial', 'pagada');
    END IF;
END $$;

-- ============================================================
-- 2. ACTUALIZACIÓN DE TABLA CITAS
-- ============================================================
ALTER TABLE public.citas ADD COLUMN IF NOT EXISTS estado_pago estado_pago_cita DEFAULT 'pendiente';
CREATE INDEX IF NOT EXISTS idx_citas_estado_pago ON public.citas(estado_pago);

COMMENT ON COLUMN public.citas.estado_pago IS 'Estado calculado automáticamente por triggers (pendiente, parcial, pagada). NO debe modificarse manualmente desde el frontend.';

-- ============================================================
-- 3. TABLA: CAJAS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.cajas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    fecha_apertura TIMESTAMPTZ NOT NULL DEFAULT now(),
    fecha_cierre TIMESTAMPTZ,
    saldo_inicial NUMERIC(12,2) NOT NULL DEFAULT 0.00 CHECK (saldo_inicial >= 0),
    saldo_final_esperado NUMERIC(12,2),
    saldo_final_real NUMERIC(12,2),
    diferencia NUMERIC(12,2),
    estado estado_caja NOT NULL DEFAULT 'abierta',
    abierta_por UUID REFERENCES public.perfiles(id) NOT NULL,
    cerrada_por UUID REFERENCES public.perfiles(id),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Restricciones y RLS
ALTER TABLE public.cajas DISABLE ROW LEVEL SECURITY;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unica_caja_abierta ON public.cajas (estado) WHERE estado = 'abierta';

-- Triggers de timestamp
DROP TRIGGER IF EXISTS trg_cajas_actualizar_timestamp ON public.cajas;
CREATE TRIGGER trg_cajas_actualizar_timestamp
BEFORE UPDATE ON public.cajas
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.cajas IS 'Registro de jornadas de caja diaria. Solo puede haber una abierta a la vez.';

-- ============================================================
-- 4. TABLA: PAGOS
-- ============================================================
-- NOTA ARQUITECTÓNICA: `pagos` representa el comprobante lógico del pago (el concepto comercial).
-- Esta separación es la base para el Sprint 7 (Facturación), permitiendo vincular facturas a pagos
-- sin confundirlos con los movimientos físicos de caja.
CREATE TABLE IF NOT EXISTS public.pagos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cita_id UUID REFERENCES public.citas(id) ON DELETE RESTRICT,
    cliente_id UUID REFERENCES public.clientes(id) ON DELETE RESTRICT,
    monto_total NUMERIC(12,2) NOT NULL CHECK (monto_total > 0),
    fecha_pago TIMESTAMPTZ NOT NULL DEFAULT now(),
    anulado BOOLEAN DEFAULT FALSE,
    pago_revertido_id UUID REFERENCES public.pagos(id),
    creado_por UUID REFERENCES public.perfiles(id) NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Restricciones y RLS
ALTER TABLE public.pagos DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_pagos_cita_id ON public.pagos(cita_id);
CREATE INDEX IF NOT EXISTS idx_pagos_cliente_id ON public.pagos(cliente_id);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha_pago ON public.pagos(fecha_pago);

-- Triggers de timestamp
DROP TRIGGER IF EXISTS trg_pagos_actualizar_timestamp ON public.pagos;
CREATE TRIGGER trg_pagos_actualizar_timestamp
BEFORE UPDATE ON public.pagos
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.pagos IS 'Representa el recibo o comprobante lógico del pago de una cita. Preparado para facturación.';

-- ============================================================
-- 5. TABLA: TRANSACCIONES_CAJA
-- ============================================================
-- NOTA ARQUITECTÓNICA: `transacciones_caja` representa puramente los movimientos financieros 
-- físicos o bancarios que afectan el balance de la caja (ingresos y egresos).
CREATE TABLE IF NOT EXISTS public.transacciones_caja (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    caja_id UUID REFERENCES public.cajas(id) ON DELETE RESTRICT NOT NULL,
    pago_id UUID REFERENCES public.pagos(id) ON DELETE RESTRICT,
    tipo tipo_transaccion NOT NULL,
    categoria TEXT NOT NULL,
    monto NUMERIC(12,2) NOT NULL CHECK (monto > 0),
    metodo metodo_pago NOT NULL,
    notas TEXT,
    anulado BOOLEAN DEFAULT FALSE,
    creado_por UUID REFERENCES public.perfiles(id) NOT NULL,
    fecha TIMESTAMPTZ NOT NULL DEFAULT now(),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Restricciones y RLS
ALTER TABLE public.transacciones_caja DISABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS idx_transacciones_caja_caja_id ON public.transacciones_caja(caja_id);
CREATE INDEX IF NOT EXISTS idx_transacciones_caja_pago_id ON public.transacciones_caja(pago_id);
CREATE INDEX IF NOT EXISTS idx_transacciones_caja_fecha ON public.transacciones_caja(fecha);
CREATE INDEX IF NOT EXISTS idx_transacciones_caja_tipo ON public.transacciones_caja(tipo);
CREATE INDEX IF NOT EXISTS idx_transacciones_caja_metodo ON public.transacciones_caja(metodo);

-- Triggers de timestamp
DROP TRIGGER IF EXISTS trg_transacciones_caja_actualizar_timestamp ON public.transacciones_caja;
CREATE TRIGGER trg_transacciones_caja_actualizar_timestamp
BEFORE UPDATE ON public.transacciones_caja
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.transacciones_caja IS 'Movimiento financiero físico o virtual que afecta el balance de la caja.';

-- ============================================================
-- 6. TRIGGERS Y LÓGICA DE NEGOCIO (CONSTRAINTS DINÁMICOS)
-- ============================================================

-- A. TRIGGER: Verificar Caja (Exactamente 1 abierta y debe ser la seleccionada)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.check_caja_abierta()
RETURNS TRIGGER AS $$
DECLARE
    v_cajas_abiertas INT;
    v_estado_caja_destino estado_caja;
BEGIN
    -- 0. Verificar que la caja indicada realmente existe
    IF NOT EXISTS (
        SELECT 1
        FROM public.cajas
        WHERE id = NEW.caja_id
    ) THEN
        RAISE EXCEPTION 'La caja especificada no existe.';
    END IF;

    -- 1. Verificar que en el sistema haya exactamente UNA caja abierta globalmente
    SELECT COUNT(*) INTO v_cajas_abiertas FROM public.cajas WHERE estado = 'abierta';
    IF v_cajas_abiertas != 1 THEN
        RAISE EXCEPTION 'Debe existir exactamente una (1) caja abierta en el sistema para registrar transacciones.';
    END IF;

    -- 2. Verificar que la caja donde se intenta registrar esté efectivamente abierta
    SELECT estado INTO v_estado_caja_destino FROM public.cajas WHERE id = NEW.caja_id;
    IF v_estado_caja_destino = 'cerrada' THEN
        RAISE EXCEPTION 'No se pueden registrar transacciones en una caja que ya fue cerrada.';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tg_check_caja_abierta ON public.transacciones_caja;
CREATE TRIGGER tg_check_caja_abierta
BEFORE INSERT OR UPDATE ON public.transacciones_caja
FOR EACH ROW EXECUTE FUNCTION public.check_caja_abierta();

-- B. TRIGGER: Actualizar estado_pago de la cita automáticamente
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.update_cita_estado_pago()
RETURNS TRIGGER AS $$
DECLARE
    v_cita_id UUID;
    v_total_pagado NUMERIC(12,2);
    v_total_estimado NUMERIC(12,2);
    v_nuevo_estado estado_pago_cita;
BEGIN
    -- Determinar el cita_id dependiendo del tipo de operación (aunque DELETE estará bloqueado, es buena práctica)
    IF TG_OP = 'DELETE' THEN
        v_cita_id := OLD.cita_id;
    ELSE
        v_cita_id := NEW.cita_id;
    END IF;

    -- Si el pago está ligado a una cita (puede haber pagos que no, aunque en el MVP sí)
    IF v_cita_id IS NOT NULL THEN
        -- 1. Calcular el total pagado (sumando pagos no anulados)
        SELECT COALESCE(SUM(monto_total), 0) INTO v_total_pagado
        FROM public.pagos
        WHERE cita_id = v_cita_id AND anulado = FALSE;

        -- 2. Obtener el total estimado de la cita
        SELECT total_estimado INTO v_total_estimado
        FROM public.citas
        WHERE id = v_cita_id;

        -- 3. Determinar estado
        IF v_total_pagado = 0 THEN
            v_nuevo_estado := 'pendiente';
        ELSIF v_total_pagado >= v_total_estimado THEN
            v_nuevo_estado := 'pagada';
        ELSE
            v_nuevo_estado := 'parcial';
        END IF;

        -- 4. Actualizar cita
        UPDATE public.citas SET estado_pago = v_nuevo_estado WHERE id = v_cita_id;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tg_update_cita_estado_pago ON public.pagos;
CREATE TRIGGER tg_update_cita_estado_pago
AFTER INSERT OR UPDATE OR DELETE ON public.pagos
FOR EACH ROW EXECUTE FUNCTION public.update_cita_estado_pago();

-- C. TRIGGER: Proteger inmutabilidad (Prohibir DELETE)
-- ------------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.prevent_delete_finanzas()
RETURNS TRIGGER AS $$
BEGIN
    RAISE EXCEPTION 'Eliminación denegada. Los registros financieros son inmutables. Utilice la función de anulación o reversión de pagos.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS tg_prevent_delete_pagos ON public.pagos;
CREATE TRIGGER tg_prevent_delete_pagos
BEFORE DELETE ON public.pagos
FOR EACH ROW EXECUTE FUNCTION public.prevent_delete_finanzas();

DROP TRIGGER IF EXISTS tg_prevent_delete_transacciones ON public.transacciones_caja;
CREATE TRIGGER tg_prevent_delete_transacciones
BEFORE DELETE ON public.transacciones_caja
FOR EACH ROW EXECUTE FUNCTION public.prevent_delete_finanzas();
