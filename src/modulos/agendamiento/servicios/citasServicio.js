import { clienteSupabase } from '@/supabase/cliente';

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

class CitasServicio {
  async obtenerCitas({ fechaInicio, fechaFin, estado } = {}) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    let query = clienteSupabase
      .from('citas')
      .select(`
        *,
        clientes (id, nombre, apellidos, whatsapp),
        citas_servicios (
          precio_cobrado,
          servicios (id, nombre, duracion_minutos)
        )
      `)
      .order('fecha', { ascending: true })
      .order('hora_inicio', { ascending: true });

    if (fechaInicio) query = query.gte('fecha', fechaInicio);
    if (fechaFin) query = query.lte('fecha', fechaFin);
    if (estado) query = query.eq('estado', estado);

    const { data, error } = await query;
    if (error) throw error;
    return data || [];
  }

  async crearCita(datosCita, serviciosSeleccionados, usuarioId = null) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    // 1. Insertar Cita
    const payloadCita = limpiarPayload({
      cliente_id: datosCita.cliente_id,
      fecha: datosCita.fecha,
      hora_inicio: datosCita.hora_inicio,
      hora_fin: datosCita.hora_fin,
      estado: datosCita.estado || 'pendiente',
      notas: datosCita.notas,
      total_estimado: parseFloat(datosCita.total_estimado) || 0,
      creado_por: usuarioId
    });

    const { data: cita, error: errorCita } = await clienteSupabase
      .from('citas')
      .insert([payloadCita])
      .select()
      .single();

    if (errorCita) throw errorCita;

    // 2. Insertar Servicios Asociados
    if (serviciosSeleccionados && serviciosSeleccionados.length > 0) {
      const payloadServicios = serviciosSeleccionados.map(s => ({
        cita_id: cita.id,
        servicio_id: s.id,
        precio_cobrado: s.precio_cobrado
      }));

      const { error: errorServicios } = await clienteSupabase
        .from('citas_servicios')
        .insert(payloadServicios);

      if (errorServicios) {
        // Rollback manual si fallan los servicios
        await clienteSupabase.from('citas').delete().eq('id', cita.id);
        throw errorServicios;
      }
    }

    return cita;
  }

  async actualizarCita(id, datosCita, serviciosSeleccionados) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    // 1. Actualizar datos base de la cita
    const payloadCita = limpiarPayload({
      fecha: datosCita.fecha,
      hora_inicio: datosCita.hora_inicio,
      hora_fin: datosCita.hora_fin,
      estado: datosCita.estado,
      notas: datosCita.notas,
      total_estimado: parseFloat(datosCita.total_estimado) || 0
    });

    const { error: errorCita } = await clienteSupabase
      .from('citas')
      .update(payloadCita)
      .eq('id', id);

    if (errorCita) throw errorCita;

    // 2. Actualizar servicios (Borrar anteriores e insertar nuevos)
    if (serviciosSeleccionados) {
      // Borramos las relaciones existentes
      const { error: errorDelete } = await clienteSupabase
        .from('citas_servicios')
        .delete()
        .eq('cita_id', id);

      if (errorDelete) throw errorDelete;

      // Insertamos las nuevas (si hay)
      if (serviciosSeleccionados.length > 0) {
        const payloadServicios = serviciosSeleccionados.map(s => ({
          cita_id: id,
          servicio_id: s.id,
          precio_cobrado: s.precio_cobrado
        }));

        const { error: errorInsert } = await clienteSupabase
          .from('citas_servicios')
          .insert(payloadServicios);

        if (errorInsert) throw errorInsert;
      }
    }

    return true;
  }

  async cambiarEstadoCita(id, estado) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('citas')
      .update({ estado })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async completarYCobrarCita({ citaId, cajaId, monto, metodo, notas = '', montoDescuento = 0, porcentajeDescuento = 0, tipoDescuento = null, detallesDescuento = null }) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data: userData, error: authError } = await clienteSupabase.auth.getUser();
    if (authError || !userData?.user) throw new Error('Usuario no autenticado');

    const { data, error } = await clienteSupabase.rpc('rpc_completar_y_cobrar_cita', {
      p_cita_id: citaId,
      p_caja_id: cajaId,
      p_monto: monto,
      p_metodo: metodo,
      p_notas: notas,
      p_usuario_id: userData.user.id,
      p_monto_descuento: montoDescuento,
      p_porcentaje_descuento: porcentajeDescuento,
      p_tipo_descuento: tipoDescuento,
      p_detalles_descuento: detallesDescuento,
    });

    if (error) {
      console.error('Error en RPC completarYCobrarCita:', error);
      throw error;
    }

    return data; // Retorna el ID del pago
  }
}

export const citasServicio = new CitasServicio();
