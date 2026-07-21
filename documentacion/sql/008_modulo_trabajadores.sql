-- ============================================================
-- Script: 008_modulo_trabajadores.sql
-- Sprint: 9 - Módulo de Trabajadores (Talento Humano)
-- ============================================================
-- INSTRUCCIONES:
-- Ejecutar este script en el Editor SQL de Supabase.
-- Requiere las tablas de citas (003) y caja (004).
-- ============================================================

-- 1. TIPOS ENUMERADOS
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'estado_trabajador') THEN
        CREATE TYPE estado_trabajador AS ENUM ('activo', 'inactivo');
    END IF;
END $$;

-- ============================================================
-- 2. TABLA: TRABAJADORES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.trabajadores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre_completo VARCHAR(255) NOT NULL,
    telefono VARCHAR(50),
    cargo VARCHAR(100),
    fecha_ingreso DATE,
    observaciones TEXT,
    estado estado_trabajador NOT NULL DEFAULT 'activo',
    creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.trabajadores DISABLE ROW LEVEL SECURITY;

-- Trigger para actualizado_en
DROP TRIGGER IF EXISTS trg_trabajadores_actualizar_timestamp ON public.trabajadores;
CREATE TRIGGER trg_trabajadores_actualizar_timestamp
BEFORE UPDATE ON public.trabajadores
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.trabajadores IS 'Directorio principal del talento humano del spa.';

-- ============================================================
-- 3. RELACIÓN CON VENTAS Y CITAS (citas_servicios)
-- ============================================================
ALTER TABLE public.citas_servicios
  ADD COLUMN IF NOT EXISTS trabajador_id UUID REFERENCES public.trabajadores(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_citas_servicios_trabajador_id ON public.citas_servicios(trabajador_id);

COMMENT ON COLUMN public.citas_servicios.trabajador_id IS 'Identifica a la persona que ejecutó este servicio específico dentro de la cita.';

-- ============================================================
-- 4. RELACIÓN CON FINANZAS Y ADELANTOS (transacciones_caja)
-- ============================================================
ALTER TABLE public.transacciones_caja
  ADD COLUMN IF NOT EXISTS trabajador_id UUID REFERENCES public.trabajadores(id) ON DELETE RESTRICT;

CREATE INDEX IF NOT EXISTS idx_transacciones_caja_trabajador_id ON public.transacciones_caja(trabajador_id);

COMMENT ON COLUMN public.transacciones_caja.trabajador_id IS 'Permite vincular egresos (como adelantos o pagos de comisiones) directamente a la ficha financiera del trabajador.';

-- ============================================================
-- 5. VISTA: CAJA DE PERÍODOS (Consolidado Mensual y Quincenal)
-- ============================================================
-- Esta vista lee de transacciones_caja y agrupa dinámicamente por Año, Mes y Quincena (1 o 2).
CREATE OR REPLACE VIEW public.vista_caja_periodos AS
SELECT 
    EXTRACT(YEAR FROM t.fecha) AS anio,
    EXTRACT(MONTH FROM t.fecha) AS mes,
    CASE 
        WHEN EXTRACT(DAY FROM t.fecha) <= 15 THEN 1 
        ELSE 2 
    END AS quincena,
    SUM(CASE WHEN t.tipo = 'ingreso' AND t.anulado = FALSE THEN t.monto ELSE 0 END) AS total_ingresos,
    SUM(CASE WHEN t.tipo = 'egreso' AND t.anulado = FALSE THEN t.monto ELSE 0 END) AS total_egresos,
    SUM(CASE WHEN t.tipo = 'ingreso' AND t.anulado = FALSE THEN t.monto ELSE 0 END) - 
    SUM(CASE WHEN t.tipo = 'egreso' AND t.anulado = FALSE THEN t.monto ELSE 0 END) AS balance_neto,
    COUNT(CASE WHEN t.anulado = FALSE THEN 1 END) AS cantidad_transacciones
FROM public.transacciones_caja t
GROUP BY 
    EXTRACT(YEAR FROM t.fecha),
    EXTRACT(MONTH FROM t.fecha),
    CASE WHEN EXTRACT(DAY FROM t.fecha) <= 15 THEN 1 ELSE 2 END
ORDER BY 
    anio DESC, mes DESC, quincena DESC;

COMMENT ON VIEW public.vista_caja_periodos IS 'Consolidado automático de transacciones de la Caja Diaria para reportes Quincenales y Mensuales. Solo lectura.';

-- ============================================================
-- 6. RPC: RESUMEN DEL TRABAJADOR
-- ============================================================
DROP FUNCTION IF EXISTS public.rpc_obtener_estadisticas_trabajador;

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
) AS $$
BEGIN
    RETURN QUERY 
    SELECT 
        -- 1. Clientes únicos atendidos
        (SELECT COUNT(DISTINCT c.cliente_id)::INT
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)
        ),
        
        -- 2. Total servicios realizados
        (SELECT COUNT(cs.servicio_id)::INT
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)
        ),
        
        -- 3. Ventas de servicios
        (SELECT COALESCE(SUM(cs.precio_cobrado), 0)::NUMERIC
         FROM public.citas_servicios cs
         JOIN public.citas c ON cs.cita_id = c.id
         WHERE cs.trabajador_id = p_trabajador_id
           AND c.estado_pago = 'pagada'
           AND (p_fecha_inicio IS NULL OR c.fecha >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR c.fecha <= p_fecha_fin)
        ),
        
        -- 4. Ventas de productos (Placeholder para cuando se implementen productos)
        0::NUMERIC,
        
        -- 5. Total adelantos recibidos en la caja diaria
        (SELECT COALESCE(SUM(tc.monto), 0)::NUMERIC
         FROM public.transacciones_caja tc
         WHERE tc.trabajador_id = p_trabajador_id
           AND tc.tipo = 'egreso'
           AND tc.categoria = 'adelanto_nomina'
           AND tc.anulado = FALSE
           AND (p_fecha_inicio IS NULL OR DATE(tc.fecha) >= p_fecha_inicio)
           AND (p_fecha_fin IS NULL OR DATE(tc.fecha) <= p_fecha_fin)
        );
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.rpc_resumen_trabajador IS 'Calcula la producción (servicios, clientes, productos) y adelantos de un trabajador.';

-- ============================================================
-- 7. RPC: HISTORIAL DE ACTIVIDAD DEL TRABAJADOR
-- ============================================================
-- Devuelve una lista unificada cronológica de todo lo que ha hecho el trabajador
CREATE OR REPLACE FUNCTION public.rpc_historial_actividad_trabajador(
    p_trabajador_id UUID,
    p_fecha_inicio DATE DEFAULT NULL,
    p_fecha_fin DATE DEFAULT NULL
)
RETURNS TABLE (
    tipo_actividad TEXT, -- 'servicio', 'adelanto', 'venta_producto'
    fecha TIMESTAMPTZ,
    descripcion TEXT,
    monto NUMERIC,
    cliente_nombre TEXT
) AS $$
BEGIN
    RETURN QUERY 
    
    -- Actividad 1: Servicios realizados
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
    
    -- Actividad 2: Adelantos financieros recibidos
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
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION public.rpc_historial_actividad_trabajador IS 'Devuelve la tabla unificada de la historia clínica laboral de un trabajador (servicios, adelantos, etc.) ordenado cronológicamente.';
