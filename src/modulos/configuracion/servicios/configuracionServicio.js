import { clienteSupabase } from '@/supabase/cliente';

/**
 * Servicio para gestionar la configuración global del negocio.
 * Usa un patrón de clave-valor sobre la tabla `configuracion`.
 */
class ConfiguracionServicio {
  /**
   * Obtiene todas las claves de configuración y las transforma a un objeto plano.
   * Ej: { negocio_nombre: 'Vanessa Spa', negocio_slogan: '...' }
   */
  async obtenerConfiguracion() {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('configuracion')
      .select('clave, valor');

    if (error) {
      console.error('[ConfiguracionServicio] Error al obtener configuración:', error);
      throw error;
    }

    // Transformar array de { clave, valor } a objeto plano
    const obj = {};
    (data || []).forEach(({ clave, valor }) => {
      obj[clave] = valor ?? '';
    });
    return obj;
  }

  /**
   * Guarda múltiples claves de configuración en un upsert masivo.
   * @param {Object} datos - Objeto plano con las claves y sus nuevos valores.
   */
  async guardarConfiguracion(datos) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const filas = Object.entries(datos).map(([clave, valor]) => ({
      clave,
      valor: valor ?? '',
      actualizado_en: new Date().toISOString(),
    }));

    const { error } = await clienteSupabase
      .from('configuracion')
      .upsert(filas, { onConflict: 'clave' });

    if (error) {
      console.error('[ConfiguracionServicio] Error al guardar configuración:', error);
      throw error;
    }

    return true;
  }
}

export const configuracionServicio = new ConfiguracionServicio();
