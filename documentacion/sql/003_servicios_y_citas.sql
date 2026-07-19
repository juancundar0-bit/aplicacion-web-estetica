-- ============================================================
-- Script: 003_servicios_y_citas.sql
-- Descripción: Tablas para el Sistema de Agendamiento
-- Sprint: 5 - Sistema de Agendamiento
-- ============================================================
-- INSTRUCCIONES:
-- Ejecutar este script en el Editor SQL de Supabase.
-- Requiere las tablas previas 'perfiles' (001) y 'clientes' (002).
-- ============================================================

-- ============================================================
-- 1. TABLA SERVICIOS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.servicios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nombre TEXT NOT NULL UNIQUE,
  descripcion TEXT,
  duracion_minutos INTEGER NOT NULL DEFAULT 60,
  precio_base NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  activo BOOLEAN NOT NULL DEFAULT true,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Evitar RLS para coherencia con la arquitectura actual
ALTER TABLE public.servicios DISABLE ROW LEVEL SECURITY;

-- Trigger para actualizado_en (Reusa la función del Sprint 4)
DROP TRIGGER IF EXISTS trg_servicios_actualizar_timestamp ON public.servicios;
CREATE TRIGGER trg_servicios_actualizar_timestamp
BEFORE UPDATE ON public.servicios
FOR EACH ROW
EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.servicios IS 'Catálogo de servicios ofrecidos por Vanessa Spa';
COMMENT ON COLUMN public.servicios.precio_base IS 'Precio predeterminado que puede ser ajustado en cada cita si es necesario';


-- ============================================================
-- 2. TABLA CITAS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.citas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE RESTRICT,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'confirmada', 'completada', 'cancelada', 'ausente')),
  notas TEXT,
  total_estimado NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  creado_por UUID REFERENCES public.perfiles(id) ON DELETE SET NULL,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  -- Validación de horario
  CONSTRAINT citas_horario_valido CHECK (hora_fin > hora_inicio)
);

-- Evitar RLS
ALTER TABLE public.citas DISABLE ROW LEVEL SECURITY;

-- Trigger para actualizado_en
DROP TRIGGER IF EXISTS trg_citas_actualizar_timestamp ON public.citas;
CREATE TRIGGER trg_citas_actualizar_timestamp
BEFORE UPDATE ON public.citas
FOR EACH ROW
EXECUTE FUNCTION public.fn_actualizar_timestamp();

-- Índices para búsqueda rápida en el calendario
CREATE INDEX IF NOT EXISTS idx_citas_fecha ON public.citas (fecha);
CREATE INDEX IF NOT EXISTS idx_citas_fecha_hora ON public.citas (fecha, hora_inicio);
CREATE INDEX IF NOT EXISTS idx_citas_cliente ON public.citas (cliente_id);
CREATE INDEX IF NOT EXISTS idx_citas_estado ON public.citas (estado);

COMMENT ON TABLE public.citas IS 'Registro de agendamiento y citas de clientes';
COMMENT ON COLUMN public.citas.cliente_id IS 'Cliente asociado a la cita. DELETE RESTRICT previene borrar al cliente si tiene citas.';


-- ============================================================
-- 3. TABLA CITAS_SERVICIOS (Muchos a Muchos)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.citas_servicios (
  cita_id UUID NOT NULL REFERENCES public.citas(id) ON DELETE CASCADE,
  servicio_id UUID NOT NULL REFERENCES public.servicios(id) ON DELETE RESTRICT,
  precio_cobrado NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
  PRIMARY KEY (cita_id, servicio_id)
);

-- Evitar RLS
ALTER TABLE public.citas_servicios DISABLE ROW LEVEL SECURITY;

COMMENT ON TABLE public.citas_servicios IS 'Relación de múltiples servicios agendados en una sola cita';
COMMENT ON COLUMN public.citas_servicios.precio_cobrado IS 'Precio congelado al momento de la cita, previniendo cambios si el precio_base del servicio sube en el futuro.';
