-- ============================================================
-- Script: 001_perfiles.sql
-- Descripción: Crear tabla de perfiles para el administrador
-- Fecha: 18/07/2026
-- Sprint: 1 - Autenticación
-- ============================================================
-- INSTRUCCIONES:
-- Ejecutar este script en el Editor SQL de Supabase.
-- El administrador se creará manualmente desde Supabase Authentication.
-- Luego se registrará su información en esta tabla.
-- ============================================================

CREATE TABLE IF NOT EXISTS public.perfiles (
  -- Identificador único, vinculado al usuario de Supabase Auth
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Información personal
  nombre_completo TEXT NOT NULL,

  -- Fechas de auditoría
  creado_en TIMESTAMPTZ NOT NULL DEFAULT now(),
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Comentario descriptivo de la tabla
COMMENT ON TABLE public.perfiles IS 'Tabla de perfiles de administradores del sistema Vanessa Spa';
COMMENT ON COLUMN public.perfiles.id IS 'UUID del usuario en auth.users de Supabase';
COMMENT ON COLUMN public.perfiles.nombre_completo IS 'Nombre completo del administrador';
COMMENT ON COLUMN public.perfiles.creado_en IS 'Fecha y hora de creación del perfil';
COMMENT ON COLUMN public.perfiles.actualizado_en IS 'Fecha y hora de la última actualización';
