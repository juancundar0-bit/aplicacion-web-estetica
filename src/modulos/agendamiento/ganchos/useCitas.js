import { useState, useCallback } from 'react';
import { citasServicio } from '../servicios/citasServicio';

export const useCitas = (opciones = { cargandoInicial: false }) => {
  const [cargando, setCargando] = useState(opciones.cargandoInicial);
  const [error, setError] = useState(null);
  const [citas, setCitas] = useState([]);

  const limpiarError = () => setError(null);

  const cargarCitas = useCallback(async (filtros = {}) => {
    setCargando(true);
    limpiarError();
    try {
      try {
        const data = await citasServicio.obtenerCitas(filtros);
        setCitas(data);
      } catch (err) {
        if (err.message === 'Cliente Supabase no inicializado' || err.code === '42P01') {
          console.warn('La tabla citas no existe o Supabase no está configurado.');
          setCitas([]);
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.error('Error al cargar citas:', err);
      setError('Ocurrió un error al cargar la agenda.');
    } finally {
      setCargando(false);
    }
  }, []);

  const crearCita = async (datos, serviciosSeleccionados, usuarioId = null) => {
    setCargando(true);
    limpiarError();
    try {
      const nueva = await citasServicio.crearCita(datos, serviciosSeleccionados, usuarioId);
      // Opcional: Podríamos re-cargar la lista o añadirla localmente
      return nueva;
    } catch (err) {
      console.error('Error al crear cita:', err);
      if (err.message?.includes('citas_horario_valido')) {
        setError('El horario es inválido (la hora de fin debe ser mayor a la hora de inicio).');
      } else {
        setError('Ocurrió un error al agendar la cita.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const actualizarCita = async (id, datos, serviciosSeleccionados) => {
    setCargando(true);
    limpiarError();
    try {
      await citasServicio.actualizarCita(id, datos, serviciosSeleccionados);
      return true;
    } catch (err) {
      console.error('Error al actualizar cita:', err);
      if (err.message?.includes('citas_horario_valido')) {
        setError('El horario es inválido (la hora de fin debe ser mayor a la hora de inicio).');
      } else {
        setError('Ocurrió un error al actualizar la cita.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const cambiarEstado = async (id, estado) => {
    setCargando(true);
    limpiarError();
    try {
      const actualizada = await citasServicio.cambiarEstadoCita(id, estado);
      setCitas(prev => prev.map(c => c.id === id ? { ...c, estado: actualizada.estado } : c));
      return actualizada;
    } catch (err) {
      console.error('Error al cambiar estado de la cita:', err);
      setError('No se pudo actualizar el estado.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const completarYCobrar = async (citaId, cajaId, monto, metodo, notas = '', datosFidelidad = {}) => {
    setCargando(true);
    limpiarError();
    try {
      const pagoId = await citasServicio.completarYCobrarCita({
        citaId, cajaId, monto, metodo, notas,
        montoDescuento:      datosFidelidad.montoDescuento      || 0,
        porcentajeDescuento: datosFidelidad.porcentajeDescuento || 0,
        tipoDescuento:       datosFidelidad.tipoDescuento       || null,
        detallesDescuento:   datosFidelidad.detallesDescuento   || null,
      });
      // Se actualiza localmente el estado de la cita
      setCitas(prev => prev.map(c => c.id === citaId ? { ...c, estado: 'completada', estado_pago: 'pagada' } : c));
      return pagoId;
    } catch (err) {
      console.error('Error al completar y cobrar la cita:', err);
      setError('No se pudo completar ni cobrar la cita.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  return {
    citas,
    cargando,
    error,
    cargarCitas,
    crearCita,
    actualizarCita,
    cambiarEstado,
    completarYCobrar,
    limpiarError
  };
};
