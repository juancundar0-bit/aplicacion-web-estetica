-- ============================================================
-- Script: 006_configuracion_negocio.sql
-- Descripción: Tabla de configuración global del negocio
-- Sprint: 8 - Configuración del Negocio
-- ============================================================

-- Crear tabla de configuración (patrón clave-valor)
CREATE TABLE IF NOT EXISTS public.configuracion (
    clave TEXT PRIMARY KEY,
    valor TEXT,
    descripcion TEXT,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Deshabilitar RLS para acceso libre desde el frontend
ALTER TABLE public.configuracion DISABLE ROW LEVEL SECURITY;

-- Trigger para actualizar timestamp
DROP TRIGGER IF EXISTS trg_configuracion_actualizar_timestamp ON public.configuracion;
CREATE TRIGGER trg_configuracion_actualizar_timestamp
BEFORE UPDATE ON public.configuracion
FOR EACH ROW EXECUTE FUNCTION public.fn_actualizar_timestamp();

COMMENT ON TABLE public.configuracion IS 'Configuración global del negocio en formato clave-valor.';

-- Insertar valores por defecto (solo si no existen)
INSERT INTO public.configuracion (clave, valor, descripcion) VALUES
    ('negocio_nombre',        'Vanessa Spa',                                           'Nombre del negocio'),
    ('negocio_slogan',        'Centro de Estética Premium',                            'Slogan del negocio'),
    ('negocio_whatsapp',      '',                                                      'Número de WhatsApp de contacto del negocio'),
    ('negocio_horario',       'Lunes a Sábado: 8:00 AM – 7:00 PM',                   'Horario de atención'),
    ('negocio_direccion',     '',                                                      'Dirección física del negocio'),
    ('whatsapp_mensaje',      'Hola {nombre}, adjuntamos el comprobante de tu servicio realizado en Vanessa Spa. Muchas gracias por confiar en nosotros. Será un gusto atenderte nuevamente. Vanessa Spa — Centro de Estética Premium.', 'Mensaje que se envía con el comprobante por WhatsApp')
ON CONFLICT (clave) DO NOTHING;
