import { useState, useCallback } from 'react';
import { cajaServicio } from '../servicios/cajaServicio';

export const useCaja = (_opciones = { cargarAlMontar: true }) => {
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [caja, setCaja] = useState(null); // Caja actual abierta (null si no hay)
  const [transacciones, setTransacciones] = useState([]);

  const limpiarError = () => setError(null);

  /**
   * Verifica si hay una caja abierta y carga sus transacciones.
   */
  const cargarCajaActual = useCallback(async () => {
    setCargando(true);
    limpiarError();
    try {
      try {
        const cajaActiva = await cajaServicio.obtenerCajaAbierta();
        setCaja(cajaActiva);
        
        if (cajaActiva) {
          const trans = await cajaServicio.obtenerTransaccionesCaja(cajaActiva.id);
          setTransacciones(trans);
        } else {
          setTransacciones([]);
        }
      } catch (err) {
        if (err.message === 'Cliente Supabase no inicializado' || err.code === '42P01') {
          console.warn('Tablas de caja no configuradas.');
          setCaja(null);
          setTransacciones([]);
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.error('Error al cargar caja:', err);
      setError(err.message || 'Error al cargar el estado de la caja');
    } finally {
      setCargando(false);
    }
  }, []);

  const abrirCaja = useCallback(async (saldo_inicial) => {
    setCargando(true);
    limpiarError();
    try {
      const nuevaCaja = await cajaServicio.abrirCaja(saldo_inicial);
      setCaja(nuevaCaja);
      setTransacciones([]);
      return nuevaCaja;
    } catch (err) {
      console.error('Error al abrir caja:', err);
      setError(err.message || 'Error al abrir la caja');
      throw err;
    } finally {
      setCargando(false);
    }
  }, []);

  const cerrarCaja = useCallback(async (saldo_final_real, saldo_final_esperado) => {
    if (!caja) return;
    setCargando(true);
    limpiarError();
    try {
      await cajaServicio.cerrarCaja(caja.id, saldo_final_real, saldo_final_esperado);
      setCaja(null);
      setTransacciones([]);
    } catch (err) {
      console.error('Error al cerrar caja:', err);
      setError(err.message || 'Error al cerrar la caja');
      throw err;
    } finally {
      setCargando(false);
    }
  }, [caja]);

  const registrarTransaccion = useCallback(async (transaccionPayload) => {
    if (!caja) throw new Error('No hay caja abierta');
    setCargando(true);
    limpiarError();
    try {
      // 1. Si es un pago de cita, registrar primero en 'pagos'
      let pago_id = null;
      if (transaccionPayload.cita_id) {
        const pago = await cajaServicio.registrarPago({
          cita_id: transaccionPayload.cita_id,
          cliente_id: transaccionPayload.cliente_id,
          monto_total: transaccionPayload.monto
        });
        pago_id = pago.id;
      }

      // 2. Registrar en 'transacciones_caja'
      const nuevaTransaccion = await cajaServicio.registrarTransaccion({
        caja_id: caja.id,
        pago_id,
        tipo: transaccionPayload.tipo,
        categoria: transaccionPayload.categoria,
        monto: transaccionPayload.monto,
        metodo: transaccionPayload.metodo,
        notas: transaccionPayload.notas
      });

      // 3. Recargar transacciones localmente o agregarlo
      setTransacciones((prev) => [nuevaTransaccion, ...prev]);
      
      return nuevaTransaccion;
    } catch (err) {
      console.error('Error al registrar transacción:', err);
      setError(err.message || 'Error al registrar la transacción');
      throw err;
    } finally {
      setCargando(false);
    }
  }, [caja]);

  return {
    cargando,
    error,
    caja,
    transacciones,
    cargarCajaActual,
    abrirCaja,
    cerrarCaja,
    registrarTransaccion,
    limpiarError
  };
};
