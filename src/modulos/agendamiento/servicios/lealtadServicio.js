import { clienteSupabase } from '@/supabase/cliente';

/**
 * Servicio para consultar el estado de lealtad de un cliente.
 * Totalmente desacoplado de otros módulos.
 */
class LealtadServicio {
  /**
   * Obtiene el estado de fidelidad del cliente desde el RPC seguro.
   * @returns {{ total_visitas_pagadas, visita_numero_siguiente, aplica_beneficio, faltan_para_beneficio }}
   */
  async obtenerEstadoLealtad(clienteId) {
    if (!clienteSupabase) throw new Error('Cliente Supabase no inicializado');

    const { data, error } = await clienteSupabase
      .rpc('rpc_obtener_estado_lealtad', { p_cliente_id: clienteId });

    if (error) {
      console.error('[LealtadServicio] Error al obtener estado de lealtad:', error);
      throw error;
    }

    // El RPC retorna una fila; extraemos la primera
    const fila = Array.isArray(data) ? data[0] : data;
    return fila || {
      total_visitas_pagadas: 0,
      visita_numero_siguiente: 1,
      aplica_beneficio: false,
      faltan_para_beneficio: 9,
    };
  }
}

export const lealtadServicio = new LealtadServicio();
