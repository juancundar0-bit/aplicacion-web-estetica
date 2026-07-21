import { useState, useEffect } from 'react';
import { useServicios } from '../ganchos/useServicios';
import { ModalServicio } from '../componentes/ModalServicio';
import { CampoBusqueda } from '@/componentes/ui/CampoBusqueda';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { serviciosConst } from '../constantes/servicios';
import {
  Plus, Edit, ToggleLeft, ToggleRight, Scissors, Timer, Tag
} from '@/tema/vanessa/iconos';
import { toast } from 'react-hot-toast';

// Formateador de precios en pesos colombianos
const formatearPrecio = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(valor);

// Formateador de duración legible
const formatearDuracion = (minutos) => {
  if (!minutos) return '—';
  if (minutos < 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const m = minutos % 60;
  return m > 0 ? `${h}h ${m}min` : `${h}h`;
};

export const PaginaServicios = () => {
  const {
    servicios, total, cargando, error,
    cargarServicios, crearServicio, actualizarServicio, cambiarEstado, eliminarServicio
  } = useServicios({ cargandoInicial: true });

  const [filtros, setFiltros] = useState({ busqueda: '', soloActivos: false, filtroEstado: 'todos' });
  const [modalAbierto, setModalAbierto] = useState(false);
  const [servicioEditar, setServicioEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [errorModal, setErrorModal] = useState(null);
  const [cambiandoEstado, setCambiandoEstado] = useState(null);

  const { titulo, subtitulo, acciones, tabla, mensajes } = serviciosConst;

  useEffect(() => {
    const soloActivos = filtros.filtroEstado === 'activos';
    const soloInactivos = filtros.filtroEstado === 'inactivos';

    let serviciosFiltrados = { busqueda: filtros.busqueda, soloActivos: soloActivos };
    // Para inactivos necesitamos traer todos y filtrar en cliente
    if (soloInactivos) {
      serviciosFiltrados = { busqueda: filtros.busqueda, soloActivos: false };
    }

    cargarServicios(serviciosFiltrados);
  }, [filtros.busqueda, filtros.filtroEstado, cargarServicios]);

  const manejarBusqueda = (termino) => {
    setFiltros(prev => ({ ...prev, busqueda: termino }));
  };

  const manejarFiltroEstado = (e) => {
    setFiltros(prev => ({ ...prev, filtroEstado: e.target.value }));
  };

  // Abrir modal para crear
  const abrirCrear = () => {
    setServicioEditar(null);
    setErrorModal(null);
    setModalAbierto(true);
  };

  // Abrir modal para editar
  const abrirEditar = (servicio) => {
    setServicioEditar(servicio);
    setErrorModal(null);
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (!guardando) {
      setModalAbierto(false);
      setServicioEditar(null);
      setErrorModal(null);
    }
  };

  const manejarGuardar = async (datos) => {
    setGuardando(true);
    setErrorModal(null);
    try {
      if (servicioEditar) {
        await actualizarServicio(servicioEditar.id, datos);
        toast.success(mensajes.actualizadoExito);
      } else {
        await crearServicio(datos);
        toast.success(mensajes.creadoExito);
      }
      cerrarModal();
      // Recargar la lista para reflejar cambios
      cargarServicios({ busqueda: filtros.busqueda, soloActivos: filtros.filtroEstado === 'activos' });
    } catch (err) {
      if (err.message === 'NOMBRE_DUPLICADO') {
        setErrorModal(mensajes.nombreDuplicado);
      } else {
        setErrorModal('Ocurrió un error inesperado. Inténtalo de nuevo.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const manejarEliminar = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar este servicio? Esta acción no se puede deshacer.')) {
      return;
    }
    setGuardando(true);
    setErrorModal(null);
    try {
      await eliminarServicio(id);
      toast.success('Servicio eliminado exitosamente.');
      cerrarModal();
      cargarServicios({ busqueda: filtros.busqueda, soloActivos: filtros.filtroEstado === 'activos' });
    } catch (err) {
      if (err.message === 'EN_USO') {
        setErrorModal('No se puede eliminar porque tiene citas asociadas. En su lugar, puedes desactivarlo usando el botón de la tabla.');
      } else {
        setErrorModal('Ocurrió un error al intentar eliminar el servicio.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const manejarCambioEstado = async (servicio) => {
    setCambiandoEstado(servicio.id);
    try {
      const nuevoEstado = !servicio.activo;
      await cambiarEstado(servicio.id, nuevoEstado);
      toast.success(nuevoEstado ? mensajes.activadoExito : mensajes.desactivadoExito);
    } catch {
      toast.error('No se pudo cambiar el estado del servicio.');
    } finally {
      setCambiandoEstado(null);
    }
  };

  // Filtrar inactivos en cliente si se selecciona ese filtro
  const serviciosMostrados = filtros.filtroEstado === 'inactivos'
    ? servicios.filter(s => !s.activo)
    : servicios;

  const col = tabla.columnas;

  return (
    <div className="animate-[fadeInPage_0.25s_ease-out]">
      {/* Encabezado */}
      <div className="mb-6 flex flex-col gap-1">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-principal)]/10">
            <Scissors className="h-5 w-5 text-[var(--color-principal)]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">{titulo}</h1>
            <p className="text-sm text-[var(--color-texto-secundario)]">{subtitulo}</p>
          </div>
        </div>
      </div>

      {/* Tarjeta principal */}
      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]">
        {/* Barra de herramientas */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[var(--color-bordes)] p-4">
          <CampoBusqueda
            placeholder={acciones.buscar}
            alBuscar={manejarBusqueda}
            claseExtra="flex-1 min-w-48"
          />
          <Select
            value={filtros.filtroEstado}
            onChange={manejarFiltroEstado}
            className="w-40"
            opciones={[
              { valor: 'todos', etiqueta: acciones.filtroTodos },
              { valor: 'activos', etiqueta: acciones.filtroActivos },
              { valor: 'inactivos', etiqueta: acciones.filtroInactivos }
            ]}
          />
          <Boton variante="primario" onClick={abrirCrear} claseExtra="gap-2">
            <Plus className="h-4 w-4" />
            {acciones.nuevo}
          </Boton>
        </div>

        {/* Estado de error */}
        {error && (
          <div className="p-6 text-center text-sm text-[var(--color-error)]">
            {error}
          </div>
        )}

        {/* Tabla */}
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)]/50">
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-texto-secundario)]">{col.nombre}</th>
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-texto-secundario)]">{col.duracion}</th>
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-texto-secundario)]">{col.precio}</th>
                <th className="px-4 py-3 text-center font-semibold text-[var(--color-texto-secundario)]">{col.estado}</th>
                <th className="px-4 py-3 text-center font-semibold text-[var(--color-texto-secundario)]">{col.acciones}</th>
              </tr>
            </thead>
            <tbody>
              {/* Skeleton de carga */}
              {cargando && serviciosMostrados.length === 0 && (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i} className="border-b border-[var(--color-bordes)]/50">
                    {Array.from({ length: 5 }).map((__, j) => (
                      <td key={j} className="px-4 py-3.5">
                        <div className="h-4 animate-pulse rounded bg-[var(--color-bordes)]" />
                      </td>
                    ))}
                  </tr>
                ))
              )}

              {/* Sin resultados */}
              {!cargando && serviciosMostrados.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-[var(--color-texto-secundario)]">
                    <Scissors className="mx-auto mb-3 h-10 w-10 opacity-30" />
                    <p className="font-medium">
                      {filtros.busqueda ? tabla.sinResultadosBusqueda : tabla.sinResultados}
                    </p>
                    {!filtros.busqueda && (
                      <p className="mt-1 text-xs opacity-70">
                        Comienza registrando el primer servicio del catálogo.
                      </p>
                    )}
                  </td>
                </tr>
              )}

              {/* Filas de servicios */}
              {serviciosMostrados.map((servicio) => (
                <tr
                  key={servicio.id}
                  className={`border-b border-[var(--color-bordes)]/50 transition-colors hover:bg-[var(--color-fondo-secundario)]/40 ${
                    !servicio.activo ? 'opacity-50' : ''
                  }`}
                >
                  {/* Nombre y descripción */}
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-[var(--color-texto-principal)]">{servicio.nombre}</div>
                    {servicio.descripcion && (
                      <div className="mt-0.5 truncate max-w-xs text-xs text-[var(--color-texto-secundario)]">
                        {servicio.descripcion}
                      </div>
                    )}
                  </td>

                  {/* Duración */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 text-[var(--color-texto-secundario)]">
                      <Timer className="h-3.5 w-3.5" />
                      <span>{formatearDuracion(servicio.duracion_minutos)}</span>
                    </div>
                  </td>

                  {/* Precio */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 font-semibold text-[var(--color-texto-principal)]">
                      <Tag className="h-3.5 w-3.5 text-[var(--color-texto-secundario)]" />
                      <span>{formatearPrecio(servicio.precio_base)}</span>
                    </div>
                  </td>

                  {/* Estado */}
                  <td className="px-4 py-3.5 text-center">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                      servicio.activo
                        ? 'bg-[var(--color-exito)]/10 text-[var(--color-exito)]'
                        : 'bg-[var(--color-texto-secundario)]/10 text-[var(--color-texto-secundario)]'
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${servicio.activo ? 'bg-[var(--color-exito)]' : 'bg-[var(--color-texto-secundario)]'}`} />
                      {servicio.activo ? serviciosConst.estados.activo : serviciosConst.estados.inactivo}
                    </span>
                  </td>

                  {/* Acciones */}
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-center gap-2">
                      {/* Editar */}
                      <button
                        onClick={() => abrirEditar(servicio)}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-principal)]/10 hover:text-[var(--color-principal)]"
                        title={acciones.editar}
                      >
                        <Edit className="h-3.5 w-3.5" />
                        {acciones.editar}
                      </button>

                      {/* Activar/Desactivar */}
                      <button
                        onClick={() => manejarCambioEstado(servicio)}
                        disabled={cambiandoEstado === servicio.id}
                        className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors disabled:opacity-50 ${
                          servicio.activo
                            ? 'text-[var(--color-advertencia)] hover:bg-[var(--color-advertencia)]/10'
                            : 'text-[var(--color-exito)] hover:bg-[var(--color-exito)]/10'
                        }`}
                        title={servicio.activo ? acciones.desactivar : acciones.activar}
                      >
                        {servicio.activo
                          ? <ToggleLeft className="h-3.5 w-3.5" />
                          : <ToggleRight className="h-3.5 w-3.5" />
                        }
                        {servicio.activo ? acciones.desactivar : acciones.activar}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Footer con conteo */}
        {serviciosMostrados.length > 0 && (
          <div className="border-t border-[var(--color-bordes)] px-4 py-3 text-xs text-[var(--color-texto-secundario)]">
            Mostrando {serviciosMostrados.length} de {total} servicios
          </div>
        )}
      </div>

      {/* Modal de crear/editar */}
      <ModalServicio
        abierto={modalAbierto}
        servicio={servicioEditar}
        alGuardar={manejarGuardar}
        alEliminar={manejarEliminar}
        alCerrar={cerrarModal}
        cargando={guardando}
        errorGlobal={errorModal}
      />
    </div>
  );
};

export default PaginaServicios;
