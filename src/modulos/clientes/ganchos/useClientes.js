import { useState, useCallback } from 'react';
import { clientesServicio } from '../servicios/clientesServicio';

export const useClientes = (opciones = { cargandoInicial: false }) => {
  const [cargando, setCargando] = useState(opciones.cargandoInicial);
  const [error, setError] = useState(null);
  
  const [clientes, setClientes] = useState([]);
  const [total, setTotal] = useState(0);
  const [paginas, setPaginas] = useState(0);

  const limpiarError = useCallback(() => setError(null), []);

  const cargarClientes = useCallback(async (filtros = { busqueda: '', pagina: 1, limite: 25, activo: true }) => {
    setCargando(true);
    limpiarError();
    try {
      // Si Supabase no está configurado, simulamos datos vacíos temporalmente
      // para no romper la UI mientras el usuario ejecuta el SQL.
      try {
        const respuesta = await clientesServicio.obtenerClientes(filtros);
        setClientes(respuesta.datos);
        setTotal(respuesta.total);
        setPaginas(respuesta.paginas);
      } catch (err) {
        if (err.message === 'Cliente Supabase no inicializado' || err.code === '42P01') {
          // 42P01 es 'relation "clientes" does not exist' en Postgres
          console.warn('La tabla clientes no existe o Supabase no está configurado. Usando array vacío.');
          setClientes([]);
          setTotal(0);
          setPaginas(0);
        } else {
          throw err;
        }
      }
    } catch (err) {
      console.error('Error al cargar clientes:', err);
      setError('Ocurrió un error al cargar la lista de clientes.');
    } finally {
      setCargando(false);
    }
  }, []);

  const crearCliente = async (datos, usuarioId) => {
    setCargando(true);
    limpiarError();
    try {
      const duplicado = await clientesServicio.verificarWhatsappExistente(datos.whatsapp);
      if (duplicado) {
        // Lanzamos advertencia, el frontend decide si bloquea o permite con warning
        throw new Error('WHATSAPP_DUPLICADO');
      }
      const nuevo = await clientesServicio.crearCliente(datos, usuarioId);
      return nuevo;
    } catch (err) {
      if (err.message !== 'WHATSAPP_DUPLICADO') {
        console.error('Error al crear cliente:', err);
        setError('Ocurrió un error al intentar registrar el cliente.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const crearClienteForzado = async (datos, usuarioId) => {
    // Si el admin acepta la advertencia de duplicado, forzamos la creación
    setCargando(true);
    limpiarError();
    try {
      const nuevo = await clientesServicio.crearCliente(datos, usuarioId);
      return nuevo;
    } catch (err) {
      console.error('Error al crear cliente:', err);
      setError('Ocurrió un error al intentar registrar el cliente.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const actualizarCliente = async (id, datos) => {
    setCargando(true);
    limpiarError();
    try {
      if (datos.whatsapp) {
        const duplicado = await clientesServicio.verificarWhatsappExistente(datos.whatsapp, id);
        if (duplicado) {
          throw new Error('WHATSAPP_DUPLICADO');
        }
      }
      const actualizado = await clientesServicio.actualizarCliente(id, datos);
      return actualizado;
    } catch (err) {
      if (err.message !== 'WHATSAPP_DUPLICADO') {
        console.error('Error al actualizar cliente:', err);
        setError('Ocurrió un error al intentar actualizar el cliente.');
      }
      throw err;
    } finally {
      setCargando(false);
    }
  };
  
  const actualizarClienteForzado = async (id, datos) => {
    setCargando(true);
    limpiarError();
    try {
      const actualizado = await clientesServicio.actualizarCliente(id, datos);
      return actualizado;
    } catch (err) {
      console.error('Error al actualizar cliente:', err);
      setError('Ocurrió un error al intentar actualizar el cliente.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const desactivarCliente = async (id) => {
    setCargando(true);
    limpiarError();
    try {
      await clientesServicio.desactivarCliente(id);
      setClientes(prev => prev.filter(c => c.id !== id));
      setTotal(prev => prev - 1);
      return true;
    } catch (err) {
      console.error('Error al desactivar cliente:', err);
      setError('Ocurrió un error al intentar desactivar el cliente.');
      throw err;
    } finally {
      setCargando(false);
    }
  };

  const obtenerDetalle = useCallback(async (id) => {
    setCargando(true);
    limpiarError();
    try {
      const detalle = await clientesServicio.obtenerClientePorId(id);
      return detalle;
    } catch (err) {
      console.error('Error al obtener detalle:', err);
      setError('No se pudo cargar la información del cliente.');
      throw err;
    } finally {
      setCargando(false);
    }
  }, []); // Sin dependencias: no usa estado local del hook, solo setters estables

  return {
    clientes,
    total,
    paginas,
    cargando,
    error,
    cargarClientes,
    crearCliente,
    crearClienteForzado,
    actualizarCliente,
    actualizarClienteForzado,
    desactivarCliente,
    obtenerDetalle,
    limpiarError
  };
};
