import { clienteSupabase } from '@/supabase/cliente';

/**
 * Convierte strings vacíos a null para evitar errores en Postgres.
 * Mismo patrón utilizado en clientesServicio.js
 */
const limpiarPayload = (obj) => {
  const limpio = {};
  for (const [clave, valor] of Object.entries(obj)) {
    if (valor === '' || valor === undefined) {
      limpio[clave] = null;
    } else {
      limpio[clave] = valor;
    }
  }
  return limpio;
};

/**
 * Servicio para gestionar la tabla 'servicios' en Supabase.
 */
class ServiciosServicio {
  /**
   * Obtiene todos los servicios con soporte de búsqueda y filtro de estado.
   */
  async obtenerServicios({ busqueda = '', soloActivos = false } = {}) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    let query = clienteSupabase
      .from('servicios')
      .select('*', { count: 'exact' })
      .order('nombre', { ascending: true });

    if (soloActivos) {
      query = query.eq('activo', true);
    }

    if (busqueda.trim()) {
      query = query.ilike('nombre', `%${busqueda.trim()}%`);
    }

    const { data, error, count } = await query;

    if (error) {
      console.error('[ServiciosServicio] Error al obtener servicios:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      throw error;
    }

    return { datos: data || [], total: count || 0 };
  }

  /**
   * Obtiene un único servicio por ID.
   */
  async obtenerServicioPorId(id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('servicios')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Crea un nuevo servicio.
   */
  async crearServicio(datosServicio) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const payload = limpiarPayload({
      nombre: datosServicio.nombre?.trim(),
      descripcion: datosServicio.descripcion,
      duracion_minutos: datosServicio.duracion_minutos
        ? parseInt(datosServicio.duracion_minutos, 10)
        : 60,
      precio_base: datosServicio.precio_base
        ? parseFloat(datosServicio.precio_base)
        : 0,
      activo: true,
    });

    console.log('[ServiciosServicio] Payload a insertar:', JSON.stringify(payload, null, 2));

    const { data, error } = await clienteSupabase
      .from('servicios')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('[ServiciosServicio] Error al crear:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      throw error;
    }

    return data;
  }

  /**
   * Actualiza un servicio existente.
   */
  async actualizarServicio(id, datosServicio) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const payload = limpiarPayload({
      nombre: datosServicio.nombre?.trim(),
      descripcion: datosServicio.descripcion,
      duracion_minutos: datosServicio.duracion_minutos
        ? parseInt(datosServicio.duracion_minutos, 10)
        : null,
      precio_base: datosServicio.precio_base !== ''
        ? parseFloat(datosServicio.precio_base)
        : null,
    });

    console.log('[ServiciosServicio] Payload a actualizar:', JSON.stringify(payload, null, 2));

    const { data, error } = await clienteSupabase
      .from('servicios')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[ServiciosServicio] Error al actualizar:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint,
      });
      throw error;
    }

    return data;
  }

  /**
   * Cambia el estado activo/inactivo de un servicio (borrado lógico).
   */
  async cambiarEstadoServicio(id, activo) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('servicios')
      .update({ activo })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Elimina un servicio permanentemente de la base de datos.
   */
  async eliminarServicio(id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { error } = await clienteSupabase
      .from('servicios')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('[ServiciosServicio] Error al eliminar:', error);
      throw error;
    }
    return true;
  }

  /**
   * Verifica si ya existe un servicio con el mismo nombre (para evitar duplicados).
   */
  async verificarNombreExistente(nombre, excluirId = null) {
    if (!clienteSupabase) return false;

    let query = clienteSupabase
      .from('servicios')
      .select('id')
      .ilike('nombre', nombre.trim());

    if (excluirId) {
      query = query.neq('id', excluirId);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data && data.length > 0;
  }
}

export const serviciosServicio = new ServiciosServicio();
