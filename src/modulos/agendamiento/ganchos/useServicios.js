import { useState, useCallback } from 'react';
import { serviciosServicio } from '../servicios/serviciosServicio';

/**
 * Hook para gestionar el catálogo de servicios.
 * Mismo patrón que useClientes.js
 */
export const useServicios = (opciones = { cargandoInicial: false }) => {
  const [cargando, setCargando] = useState(opciones.cargandoInicial);
  const [error, setError] = useState(null);

  const [servicios, setServicios] = useState([]);
  const [total, setTotal] = useState(0);

  const limpiarError = () => setError(null);

  /**
   * Carga la lista de servicios aplicando filtros.
   */
  const cargarServicios = useCallback(async (filtros = { busqueda: '', soloActivos: false }) => {
    setCargando(true);
    limpiarError();
    try {
      try {
        const respuesta = await serviciosServicio.obtenerServicios(filtros);
        setServicios(respuesta.datos);
        setTotal(respuesta.total);
      } catch (err) {
        if (err.message === 'Cliente Supabase no inicializado' || err.code === '42P01') {
          console.warn('La tabla servicios no existe o Supabase no está configurado.');
          setServicios([]);
          setTotal(0);
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.error('Error al cargar servicios:', err);
      setError('Ocurrió un error al cargar el catálogo de servicios.');
    } finally {
      setCargando(false);
    }
  }, []);

  /**
   * Crea un nuevo servicio validando que el nombre no esté duplicado.
   */
  const crearServicio = async (datos) => {
    setCargando(true);
    limpiarError();
    try {
      const duplicado = await serviciosServicio.verificarNombreExistente(datos.nombre);
      if (duplicado) {
        throw new Error('NOMBRE_DUPLICADO');
      }
      const nuevo = await serviciosServicio.crearServicio(datos);
      setServicios(prev => [nuevo, ...prev]);
      setTotal(prev => prev + 1);
      return nuevo;
    } catch (err) {
      if (err.message !== 'NOMBRE_DUPLICADO') {
        console.error('Error al crear servicio:', err);
        setError('Ocurrió un error al intentar registrar el servicio.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  /**
   * Actualiza un servicio existente.
   */
  const actualizarServicio = async (id, datos) => {
    setCargando(true);
    limpiarError();
    try {
      const duplicado = await serviciosServicio.verificarNombreExistente(datos.nombre, id);
      if (duplicado) {
        throw new Error('NOMBRE_DUPLICADO');
      }
      const actualizado = await serviciosServicio.actualizarServicio(id, datos);
      setServicios(prev => prev.map(s => s.id === id ? actualizado : s));
      return actualizado;
    } catch (err) {
      if (err.message !== 'NOMBRE_DUPLICADO') {
        console.error('Error al actualizar servicio:', err);
        setError('Ocurrió un error al intentar actualizar el servicio.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  /**
   * Activa o desactiva un servicio.
   */
  const cambiarEstado = async (id, activo) => {
    setCargando(true);
    limpiarError();
    try {
      const actualizado = await serviciosServicio.cambiarEstadoServicio(id, activo);
      setServicios(prev => prev.map(s => s.id === id ? actualizado : s));
      return actualizado;
    } catch (err) {
      console.error('Error al cambiar estado del servicio:', err);
      setError('No se pudo cambiar el estado del servicio.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  /**
   * Elimina un servicio permanentemente.
   */
  const eliminarServicio = async (id) => {
    setCargando(true);
    limpiarError();
    try {
      await serviciosServicio.eliminarServicio(id);
      setServicios(prev => prev.filter(s => s.id !== id));
      setTotal(prev => prev - 1);
      return true;
    } catch (err) {
      console.error('Error al eliminar servicio:', err);
      // PostgreSQL lanza error 23503 si viola restricción de llave foránea (ON DELETE RESTRICT)
      if (err.code === '23503') {
        throw new Error('EN_USO');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  return {
    servicios,
    total,
    cargando,
    error,
    cargarServicios,
    crearServicio,
    actualizarServicio,
    cambiarEstado,
    eliminarServicio,
    limpiarError,
  };
};
