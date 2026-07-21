import { clienteSupabase } from '@/supabase/cliente';

class TrabajadoresServicio {
  async obtenerTrabajadores() {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('trabajadores')
      .select('*')
      .order('nombre_completo', { ascending: true });

    if (error) {
      console.error('Error al obtener trabajadores:', error);
      throw error;
    }

    return data;
  }

  async obtenerTrabajadoresActivos() {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('trabajadores')
      .select('*')
      .eq('estado', 'activo')
      .order('nombre_completo', { ascending: true });

    if (error) {
      console.error('Error al obtener trabajadores activos:', error);
      throw error;
    }

    return data;
  }

  async crearTrabajador(trabajador) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('trabajadores')
      .insert([trabajador])
      .select()
      .single();

    if (error) {
      console.error('Error al crear trabajador:', error);
      throw error;
    }

    return data;
  }

  async actualizarTrabajador(id, trabajador) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('trabajadores')
      .update(trabajador)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al actualizar trabajador:', error);
      throw error;
    }

    return data;
  }

  async cambiarEstadoTrabajador(id, estado) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('trabajadores')
      .update({ estado })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al cambiar estado del trabajador:', error);
      throw error;
    }

    return data;
  }

  async obtenerResumenTrabajador(id, fechaInicio = null, fechaFin = null) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const params = { p_trabajador_id: id };
    if (fechaInicio) params.p_fecha_inicio = fechaInicio;
    if (fechaFin) params.p_fecha_fin = fechaFin;

    const { data, error } = await clienteSupabase.rpc('rpc_resumen_trabajador', params);

    if (error) {
      console.error('Error al obtener resumen del trabajador:', error);
      throw error;
    }

    return data?.[0] || {
      clientes_atendidos: 0,
      servicios_realizados: 0,
      ventas_servicios: 0,
      ventas_productos: 0,
      adelantos: 0
    };
  }

  async obtenerHistorialTrabajador(id, fechaInicio = null, fechaFin = null) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const params = { p_trabajador_id: id };
    if (fechaInicio) params.p_fecha_inicio = fechaInicio;
    if (fechaFin) params.p_fecha_fin = fechaFin;

    const { data, error } = await clienteSupabase.rpc('rpc_historial_actividad_trabajador', params);

    if (error) {
      console.error('Error al obtener historial del trabajador:', error);
      throw error;
    }

    return data || [];
  }
}

export const trabajadoresServicio = new TrabajadoresServicio();
