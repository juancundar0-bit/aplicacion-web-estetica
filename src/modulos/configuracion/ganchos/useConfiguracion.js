import { useState, useCallback } from 'react';
import { configuracionServicio } from '../servicios/configuracionServicio';

const DEFAULTS = {
  negocio_nombre:    'Vanessa Spa',
  negocio_slogan:    'Centro de Estética Premium',
  negocio_whatsapp:  '',
  negocio_horario:   'Lunes a Sábado: 8:00 AM – 7:00 PM',
  negocio_direccion: '',
  whatsapp_mensaje:  'Hola {nombre}, adjuntamos el comprobante de tu servicio realizado en Vanessa Spa. Muchas gracias por confiar en nosotros. Será un gusto atenderte nuevamente. Vanessa Spa — Centro de Estética Premium.',
};

export const useConfiguracion = () => {
  const [configuracion, setConfiguracion] = useState(DEFAULTS);
  const [cargando, setCargando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const cargarConfiguracion = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const datos = await configuracionServicio.obtenerConfiguracion();
      // Mezclar con los defaults para no perder claves no existentes en BD todavía
      setConfiguracion({ ...DEFAULTS, ...datos });
    } catch (err) {
      console.error('[useConfiguracion] Error al cargar:', err);
      setError('No se pudo cargar la configuración. Verifica la conexión con la base de datos.');
    } finally {
      setCargando(false);
    }
  }, []);

  const guardarConfiguracion = useCallback(async (datos) => {
    setGuardando(true);
    setError(null);
    try {
      await configuracionServicio.guardarConfiguracion(datos);
      setConfiguracion(prev => ({ ...prev, ...datos }));
      return true;
    } catch (err) {
      console.error('[useConfiguracion] Error al guardar:', err);
      setError('No se pudo guardar la configuración.');
      throw err;
    } finally {
      setGuardando(false);
    }
  }, []);

  return {
    configuracion,
    cargando,
    guardando,
    error,
    cargarConfiguracion,
    guardarConfiguracion,
  };
};
