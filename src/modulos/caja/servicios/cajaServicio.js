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

class CajaServicio {
  
  /**
   * Obtiene la caja actualmente abierta, si la hay.
   */
  async obtenerCajaAbierta() {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('cajas')
      .select('*')
      .eq('estado', 'abierta')
      .maybeSingle();
      
    if (error) {
      console.error('Error al obtener caja abierta:', error);
      throw error;
    }
    
    return data; // Retorna null si no hay ninguna caja abierta
  }

  /**
   * Abre una nueva jornada de caja.
   */
  async abrirCaja(saldo_inicial) {
    const { data: userData, error: authError } = await clienteSupabase.auth.getUser();
    if (authError || !userData?.user) throw new Error('Usuario no autenticado');

    const payload = {
      saldo_inicial,
      estado: 'abierta',
      abierta_por: userData.user.id
    };

    const { data, error } = await clienteSupabase
      .from('cajas')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Error al abrir caja:', error);
      throw error;
    }

    return data;
  }

  /**
   * Cierra la caja actual.
   */
  async cerrarCaja(id, saldo_final_real, saldo_final_esperado) {
    const { data: userData, error: authError } = await clienteSupabase.auth.getUser();
    if (authError || !userData?.user) throw new Error('Usuario no autenticado');

    const diferencia = saldo_final_real - saldo_final_esperado;

    const payload = {
      estado: 'cerrada',
      fecha_cierre: new Date().toISOString(),
      saldo_final_esperado,
      saldo_final_real,
      diferencia,
      cerrada_por: userData.user.id
    };

    const { data, error } = await clienteSupabase
      .from('cajas')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('Error al cerrar caja:', error);
      throw error;
    }

    return data;
  }

  /**
   * Registra un pago lógico (comprobante)
   */
  async registrarPago({ cita_id, cliente_id, monto_total }) {
    const { data: userData, error: authError } = await clienteSupabase.auth.getUser();
    if (authError || !userData?.user) throw new Error('Usuario no autenticado');

    const payload = limpiarPayload({
      cita_id,
      cliente_id,
      monto_total,
      creado_por: userData.user.id
    });

    const { data, error } = await clienteSupabase
      .from('pagos')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar pago:', error);
      throw error;
    }

    return data;
  }

  /**
   * Registra un movimiento físico de caja (transacción)
   */
  async registrarTransaccion({ caja_id, pago_id, tipo, categoria, monto, metodo, notas }) {
    const { data: userData, error: authError } = await clienteSupabase.auth.getUser();
    if (authError || !userData?.user) throw new Error('Usuario no autenticado');

    const payload = limpiarPayload({
      caja_id,
      pago_id,
      tipo,
      categoria,
      monto,
      metodo,
      notas,
      creado_por: userData.user.id
    });

    const { data, error } = await clienteSupabase
      .from('transacciones_caja')
      .insert([payload])
      .select()
      .single();

    if (error) {
      console.error('Error al registrar transacción:', error);
      throw error;
    }

    return data;
  }

  /**
   * Obtiene todas las transacciones de una caja específica.
   */
  async obtenerTransaccionesCaja(caja_id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    const { data, error } = await clienteSupabase
      .from('transacciones_caja')
      .select(`
        *,
        pagos (
          cita_id,
          cliente_id,
          monto_descuento,
          tipo_descuento,
          visita_numero,
          clientes ( nombre, apellidos )
        )
      `)
      .eq('caja_id', caja_id)
      .order('fecha', { ascending: false });

    if (error) {
      console.error('Error al obtener transacciones:', error);
      throw error;
    }

    return data;
  }

  /**
   * Obtiene el historial financiero (pagos y transacciones) de un cliente específico.
   */
  async obtenerHistorialPagosCliente(cliente_id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');
    
    // Consultamos los pagos del cliente y anexamos la info de sus transacciones y de la cita asociada
    const { data, error } = await clienteSupabase
      .from('pagos')
      .select(`
        *,
        clientes (
          id,
          nombre,
          apellidos,
          whatsapp
        ),
        transacciones_caja (
          id,
          monto,
          metodo,
          fecha,
          categoria,
          notas
        ),
        citas (
          fecha,
          estado_pago,
          total_estimado,
          citas_servicios (
            precio_cobrado,
            servicios (
              nombre
            )
          )
        )
      `)
      .eq('cliente_id', cliente_id)
      .order('creado_en', { ascending: false });

    if (error) {
      console.error('Error al obtener historial de pagos:', error);
      throw error;
    }

    return data;
  }
  /**
   * Obtiene la lista de pagos recientes para la página de Facturación.
   * Soporta filtro por cliente y por rango de fechas.
   */
  async obtenerPagosRecientes({ limite = 50, cliente_id = null, desde = null, hasta = null } = {}) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    let query = clienteSupabase
      .from('pagos')
      .select(`
        *,
        clientes (
          id,
          nombre,
          apellidos,
          whatsapp
        ),
        transacciones_caja (
          id,
          monto,
          metodo,
          categoria,
          fecha
        ),
        citas (
          fecha,
          estado_pago,
          total_estimado,
          citas_servicios (
            precio_cobrado,
            servicios (
              nombre
            )
          )
        )
      `)
      .eq('anulado', false)
      .order('creado_en', { ascending: false })
      .limit(limite);

    if (cliente_id) {
      query = query.eq('cliente_id', cliente_id);
    }
    if (desde) {
      query = query.gte('creado_en', desde);
    }
    if (hasta) {
      query = query.lte('creado_en', hasta);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error al obtener pagos recientes:', error);
      throw error;
    }
    return data || [];
  }

  /**
   * Obtiene el detalle completo de un pago específico para generar el recibo.
   */
  async obtenerDetallePago(pago_id) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .from('pagos')
      .select(`
        *,
        clientes (
          id,
          nombre,
          apellidos,
          whatsapp
        ),
        transacciones_caja (
          id,
          monto,
          metodo,
          categoria,
          fecha,
          notas
        ),
        citas (
          fecha,
          hora_inicio,
          estado_pago,
          total_estimado,
          citas_servicios (
            precio_cobrado,
            servicios (
              nombre,
              duracion_minutos
            )
          )
        )
      `)
      .eq('id', pago_id)
      .single();

    if (error) {
      console.error('Error al obtener detalle del pago:', error);
      throw error;
    }
    return data;
  }
}

export const cajaServicio = new CajaServicio();
