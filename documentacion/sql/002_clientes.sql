-- ============================================================
-- Script: 002_clientes.sql
-- Descripción: Tabla principal de clientes de Vanessa Spa
-- Sprint: 4 - Gestión de Clientes (Ajustes de robustez)
-- ============================================================
-- INSTRUCCIONES:
-- Ejecutar este script en el Editor SQL de Supabase.
-- La tabla perfiles ya debe existir (Sprint 1).
-- ============================================================

-- Habilitar extensión pg_trgm para búsquedas GIN difusas
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS public.clientes (
  -- Identificador principal
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

  -- Campos obligatorios
  nombre TEXT NOT NULL,
  whatsapp TEXT NOT NULL,

  -- Campos adicionales
  apellidos TEXT,
  nombre_busqueda TEXT, -- Útil para concatenar nombre + apellidos y hacer búsquedas GIN
  telefono_secundario TEXT,
  sexo TEXT,
  fecha_nacimiento DATE,
  direccion TEXT,
  notas TEXT,
  fecha_primer_servicio DATE,
  fecha_ultimo_servicio DATE,

  -- Control de borrado lógico
  activo BOOLEAN NOT NULL DEFAULT true,

  -- Auditoría
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- Quién creó el registro (referencia al admin)
  creado_por UUID REFERENCES public.perfiles(id) ON DELETE SET NULL
);

-- Índices de búsqueda y rendimiento
CREATE INDEX IF NOT EXISTS idx_clientes_whatsapp ON public.clientes (whatsapp);
CREATE INDEX IF NOT EXISTS idx_clientes_nombre ON public.clientes USING gin (nombre gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_clientes_nombre_busqueda ON public.clientes USING gin (nombre_busqueda gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_clientes_activo ON public.clientes (activo) WHERE activo = true;
CREATE INDEX IF NOT EXISTS idx_clientes_creado_en ON public.clientes (creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_clientes_ultimo_servicio ON public.clientes (fecha_ultimo_servicio DESC);

-- ============================================================
-- FUNCIONES Y TRIGGERS DE ROBUSTEZ
-- ============================================================

-- 1. Trigger para actualizar automáticamente actualizado_en
CREATE OR REPLACE FUNCTION public.fn_actualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.actualizado_en = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_clientes_actualizar_timestamp ON public.clientes;
CREATE TRIGGER trg_clientes_actualizar_timestamp
BEFORE UPDATE ON public.clientes
FOR EACH ROW
EXECUTE FUNCTION public.fn_actualizar_timestamp();


-- 2. Trigger para generar automáticamente nombre_busqueda
CREATE OR REPLACE FUNCTION public.fn_clientes_generar_nombre_busqueda()
RETURNS TRIGGER AS $$
BEGIN
  -- Concatena nombre y apellidos, quita espacios extra y pasa a minúsculas
  NEW.nombre_busqueda = lower(trim(regexp_replace(
    coalesce(NEW.nombre, '') || ' ' || coalesce(NEW.apellidos, ''), 
    '\s+', ' ', 'g'
  )));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_clientes_generar_nombre_busqueda ON public.clientes;
CREATE TRIGGER trg_clientes_generar_nombre_busqueda
BEFORE INSERT OR UPDATE OF nombre, apellidos ON public.clientes
FOR EACH ROW
EXECUTE FUNCTION public.fn_clientes_generar_nombre_busqueda();


-- Comentarios explicativos
COMMENT ON TABLE public.clientes IS 'Tabla principal de clientes de Vanessa Spa';
COMMENT ON COLUMN public.clientes.whatsapp IS 'Número de WhatsApp - Identificador principal de búsqueda. NO es UNIQUE. Formato internacional.';
COMMENT ON COLUMN public.clientes.activo IS 'Borrado lógico: false = eliminado / inactivo';
COMMENT ON COLUMN public.clientes.creado_por IS 'UUID del administrador que registró al cliente';
COMMENT ON COLUMN public.clientes.nombre_busqueda IS 'Campo auto-generado por trigger para búsquedas difusas.';
