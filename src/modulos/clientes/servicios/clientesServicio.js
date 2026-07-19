import { clienteSupabase } from '@/supabase/cliente';

/**
 * Convierte strings vacíos a null para evitar errores de Postgres.
 * Postgres rechaza "" en columnas DATE, UUID, etc.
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
 * Servicio para gestionar la comunicación con la tabla 'clientes' en Supabase.
 */
class ClientesServicio {
  
  /**
   * Obtiene la lista de clientes con soporte para búsqueda y paginación.
   */
  async obtenerClientes({ busqueda = '', pagina = 1, limite = 25, activo = true }) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    let query = clienteSupabase
      .from('clientes')
      .select('*', { count: 'exact' });

    if (activo !== null) {
      query = query.eq('activo', activo);
    }

    if (busqueda && busqueda.trim() !== '') {
      // Usar búsqueda difusa o exacta dependiendo de si es número
      const esNumero = /^\d+$/.test(busqueda.replace(/\s|\+/g, ''));
      if (esNumero) {
        query = query.ilike('whatsapp', `%${busqueda}%`);
      } else {
        query = query.or(`nombre.ilike.%${busqueda}%,apellidos.ilike.%${busqueda}%,nombre_busqueda.ilike.%${busqueda}%`);
      }
    }

    // Paginación
    const from = (pagina - 1) * limite;
    const to = from + limite - 1;

    query = query
      .order('creado_en', { ascending: false })
      .range(from, to);

    const { data, error, count } = await query;

    if (error) throw error;
    
    return {
      datos: data || [],
      total: count || 0,
      paginas: Math.ceil((count || 0) / limite)
    };
  }
  /**
   * Obtiene todos los clientes sin paginación (útil para exportar a Excel).
   */
  async obtenerTodosLosClientes({ busqueda = '', activo = true }) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    let query = clienteSupabase
      .from('clientes')
      .select('*');

    if (activo !== null) {
      query = query.eq('activo', activo);
    }

    if (busqueda && busqueda.trim() !== '') {
      const esNumero = /^\d+$/.test(busqueda.replace(/\s|\+/g, ''));
      if (esNumero) {
        query = query.ilike('whatsapp', `%${busqueda}%`);
      } else {
        query = query.or(`nombre.ilike.%${busqueda}%,apellidos.ilike.%${busqueda}%,nombre_busqueda.ilike.%${busqueda}%`);
      }
    }

    query = query.order('creado_en', { ascending: false });

    const { data, error } = await query;

    if (error) throw error;
    
    return data || [];
  }
  /**
   * Obtiene un cliente por su ID.
   */
  async obtenerClientePorId(id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('clientes')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Verifica si ya existe un cliente activo con el mismo número de WhatsApp.
   */
  async verificarWhatsappExistente(whatsapp, excluirId = null) {
    if (!clienteSupabase) return false;

    let query = clienteSupabase
      .from('clientes')
      .select('id, nombre')
      .eq('whatsapp', whatsapp.replace(/\s+/g, ''))
      .eq('activo', true);

    if (excluirId) {
      query = query.neq('id', excluirId);
    }

    const { data, error } = await query;
    if (error) throw error;

    return data && data.length > 0 ? data[0] : null;
  }

  /**
   * Crea un nuevo cliente.
   */
  async crearCliente(datosCliente, usuarioId) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const payload = limpiarPayload({
      nombre: datosCliente.nombre,
      apellidos: datosCliente.apellidos,
      whatsapp: datosCliente.whatsapp?.replace(/\s+/g, ''),
      telefono_secundario: datosCliente.telefono_secundario,
      sexo: datosCliente.sexo,
      fecha_nacimiento: datosCliente.fecha_nacimiento,
      direccion: datosCliente.direccion,
      notas: datosCliente.notas,
      creado_por: usuarioId || null
    });

    console.log('[ClientesServicio] Payload a insertar:', JSON.stringify(payload, null, 2));

    const { data, error } = await clienteSupabase
      .from('clientes')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('[ClientesServicio] Error Supabase:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      throw error;
    }
    return data;
  }

  /**
   * Actualiza los datos de un cliente existente.
   */
  async actualizarCliente(id, datosCliente) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const payload = limpiarPayload({
      nombre: datosCliente.nombre,
      apellidos: datosCliente.apellidos,
      whatsapp: datosCliente.whatsapp?.replace(/\s+/g, ''),
      telefono_secundario: datosCliente.telefono_secundario,
      sexo: datosCliente.sexo,
      fecha_nacimiento: datosCliente.fecha_nacimiento,
      direccion: datosCliente.direccion,
      notas: datosCliente.notas
    });

    console.log('[ClientesServicio] Payload a actualizar:', JSON.stringify(payload, null, 2));

    const { data, error } = await clienteSupabase
      .from('clientes')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[ClientesServicio] Error Supabase:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      });
      throw error;
    }
    return data;
  }

  /**
   * Realiza un borrado lógico del cliente (lo desactiva).
   */
  async desactivarCliente(id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('clientes')
      .update({ activo: false, actualizado_en: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

export const clientesServicio = new ClientesServicio();
