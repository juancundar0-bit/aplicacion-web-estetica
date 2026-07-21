import { useState, useEffect, useCallback } from 'react';
import { useCitas } from '../ganchos/useCitas';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { Plus, CalendarDays, Clock, User, Scissors, X } from '@/tema/vanessa/iconos';
import { ModalCita } from '../componentes/ModalCita';
import { ModalCompletarCobrar } from '../componentes/ModalCompletarCobrar';
import { CalendarioPrincipal } from '../componentes/CalendarioPrincipal';
import { InsigniaEstadoCita } from '../componentes/InsigniaEstadoCita';
import toast from 'react-hot-toast';

const formatearPrecio = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v);

export const PaginaAgenda = () => {
  const { citas, cargando, cargarCitas, crearCita, actualizarCita, cambiarEstado, completarYCobrar } = useCitas({ cargandoInicial: true });

  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalCobro, setModalCobro] = useState(false);
  const [citaEdicion, setCitaEdicion] = useState(null);
  const [panelCita, setPanelCita] = useState(null);
  const [fechaPreseleccionada, setFechaPreseleccionada] = useState(null);

  useEffect(() => {
    cargarCitas();
  }, [cargarCitas]);

  const abrirCrear = useCallback((fecha = null) => {
    setCitaEdicion(null);
    setFechaPreseleccionada(fecha);
    setModalAbierto(true);
    setPanelCita(null);
  }, []);

  const abrirEditar = () => {
    setCitaEdicion(panelCita);
    setModalAbierto(true);
  };

  const manejarGuardar = async (payload, serviciosSeleccionados, usuarioId) => {
    try {
      if (citaEdicion) {
        await actualizarCita(citaEdicion.id, payload, serviciosSeleccionados);
        toast.success('Cita actualizada exitosamente');
      } else {
        await crearCita(payload, serviciosSeleccionados, usuarioId);
        toast.success('Cita agendada exitosamente');
      }
      setModalAbierto(false);
      setPanelCita(null);
      cargarCitas();
    } catch (err) {
      toast.error(err.message || 'Error al guardar la cita');
      throw err;
    }
  };

  const manejarCambioEstado = async (id, nuevoEstado) => {
    if (nuevoEstado === 'completada') {
      const citaActual = citas.find(c => c.id === id);
      if (citaActual?.estado_pago === 'pagada') {
        toast.error('Esta cita ya se encuentra pagada. No se puede volver a cobrar.');
        return;
      }
      // Mostrar el modal de cobro y abortar la actualización directa
      setPanelCita(citaActual);
      setModalCobro(true);
      return;
    }

    try {
      await cambiarEstado(id, nuevoEstado);
      toast.success('Estado actualizado');
      setPanelCita(prev => prev ? { ...prev, estado: nuevoEstado } : prev);
      cargarCitas();
    } catch {
      toast.error('No se pudo actualizar el estado');
    }
  };

  const handleClickCita = useCallback((cita) => {
    setPanelCita(cita);
  }, []);

  const handleClickFecha = useCallback((fechaStr) => {
    abrirCrear(fechaStr);
  }, [abrirCrear]);

  return (
    <div className="flex flex-col gap-6 animate-[fadeIn_0.3s_ease-out]">

      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">Agenda de Citas</h1>
          <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
            Vista mensual, semanal y diaria de tu agenda.
          </p>
        </div>
        <Boton variante="primario" onClick={() => abrirCrear()} claseExtra="gap-2 shrink-0">
          <Plus className="h-4 w-4" />
          Nueva Cita
        </Boton>
      </div>

      {/* Área principal */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">

        {/* Calendario */}
        <div className={`min-w-0 flex-1 transition-all duration-300 ${panelCita ? 'lg:max-w-[calc(100%-340px)]' : 'w-full'}`}>
          {cargando && citas.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] py-20 text-[var(--color-texto-secundario)]">
              <CalendarDays className="mb-2 h-10 w-10 animate-pulse opacity-50" />
              <span className="text-sm">Cargando agenda...</span>
            </div>
          ) : (
            <CalendarioPrincipal
              citas={citas}
              onClickCita={handleClickCita}
              onClickFecha={handleClickFecha}
            />
          )}
        </div>

        {/* Panel lateral detalle */}
        {panelCita && (
          <aside className="w-full animate-[slideUp_0.25s_ease-out] rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-lg lg:w-80 lg:shrink-0">

            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--color-texto-principal)]">Detalle de Cita</span>
              <button
                onClick={() => setPanelCita(null)}
                className="rounded-lg p-1 text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mb-4">
              <InsigniaEstadoCita estado={panelCita.estado} />
            </div>

            <div className="mb-4 flex items-center gap-3 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-principal)]/10 text-[var(--color-principal)]">
                <User className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--color-texto-principal)]">
                  {panelCita.clientes?.nombre} {panelCita.clientes?.apellidos}
                </p>
                <p className="text-xs text-[var(--color-texto-secundario)]">{panelCita.clientes?.whatsapp}</p>
              </div>
            </div>

            <div className="mb-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm">
                <CalendarDays className="h-4 w-4 text-[var(--color-principal)]" />
                <span className="font-medium text-[var(--color-texto-principal)]">{panelCita.fecha}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-[var(--color-principal)]" />
                <span className="font-medium text-[var(--color-texto-principal)]">
                  {panelCita.hora_inicio?.slice(0, 5)} – {panelCita.hora_fin?.slice(0, 5)}
                </span>
              </div>
            </div>

            {panelCita.citas_servicios?.length > 0 && (
              <div className="mb-4">
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-texto-secundario)]">
                  <Scissors className="h-3.5 w-3.5" />
                  Servicios
                </p>
                <ul className="flex flex-col gap-1.5">
                  {panelCita.citas_servicios.map((cs, i) => (
                    <li key={i} className="flex items-center justify-between rounded-lg bg-[var(--color-fondo-secundario)] px-3 py-2 text-xs">
                      <span className="text-[var(--color-texto-principal)]">{cs.servicios?.nombre}</span>
                      <span className="font-semibold text-[var(--color-principal)]">{formatearPrecio(cs.precio_cobrado)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-right text-sm font-bold text-[var(--color-texto-principal)]">
                  Total: {formatearPrecio(panelCita.total_estimado)}
                </p>
              </div>
            )}

            {panelCita.notas && (
              <div className="mb-4 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-3 text-xs text-[var(--color-texto-secundario)] italic">
                {panelCita.notas}
              </div>
            )}

            <div className="mb-4">
              <Select
                label="Cambiar estado"
                value={panelCita.estado}
                onChange={(e) => manejarCambioEstado(panelCita.id, e.target.value)}
                opciones={[
                  { valor: 'pendiente',  etiqueta: 'Pendiente' },
                  { valor: 'completada', etiqueta: 'Completada' },
                  { valor: 'cancelada',  etiqueta: 'Cancelada' },
                ]}
              />
            </div>

            <Boton variante="primario" onClick={abrirEditar} claseExtra="w-full justify-center">
              Editar Cita
            </Boton>
          </aside>
        )}
      </div>

      <ModalCita
        abierto={modalAbierto}
        alCerrar={() => setModalAbierto(false)}
        citaEdicion={citaEdicion}
        alGuardar={manejarGuardar}
        cargando={cargando}
        fechaPreseleccionada={fechaPreseleccionada}
      />

      <ModalCompletarCobrar
        abierto={modalCobro}
        alCerrar={() => setModalCobro(false)}
        cita={panelCita}
        onCompletado={async (citaId, cajaId, monto, metodo, datosFidelidad) => {
          await completarYCobrar(citaId, cajaId, monto, metodo, 'Pago por completar cita', datosFidelidad);
          toast.success('Cita completada y pago registrado');
          setPanelCita(null);
          cargarCitas();
        }}
      />
    </div>
  );
};
