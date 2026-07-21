import { useState, useEffect } from 'react';
import { Modal } from '@/componentes/ui/Modal';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { CalendarDays, Clock, FileText, CheckCircle2 } from '@/tema/vanessa/iconos';
import { useAutenticacion } from '@/ganchos/useAutenticacion';
import { BuscadorClienteInteligente } from './BuscadorClienteInteligente';
import { SelectorServiciosMultiple } from './SelectorServiciosMultiple';
import { ModalCobrarCita } from '@/modulos/caja/componentes/ModalCobrarCita';
import { validarCita, calcularHoraFin } from '../validaciones/citas';
import toast from 'react-hot-toast';

export const ModalCita = ({ abierto, alCerrar, alGuardar, citaEdicion, cargando, fechaPreseleccionada }) => {
  const { usuario } = useAutenticacion();

  const [datosCita, setDatosCita] = useState({
    cliente_id: '',
    fecha: new Date().toISOString().split('T')[0],
    hora_inicio: '09:00',
    hora_fin: '10:00',
    estado: 'pendiente',
    notas: '',
    total_estimado: 0
  });

  const [clienteSeleccionado, setClienteSeleccionado] = useState(null);
  const [serviciosSeleccionados, setServiciosSeleccionados] = useState([]);
  const [errores, setErrores] = useState({});
  const [modalCobroAbierto, setModalCobroAbierto] = useState(false);

  useEffect(() => {
    if (abierto) {
      if (citaEdicion) {
        setDatosCita({
          cliente_id: citaEdicion.cliente_id,
          fecha: citaEdicion.fecha,
          hora_inicio: citaEdicion.hora_inicio.slice(0, 5),
          hora_fin: citaEdicion.hora_fin.slice(0, 5),
          estado: citaEdicion.estado,
          notas: citaEdicion.notas || '',
          total_estimado: citaEdicion.total_estimado
        });
        setClienteSeleccionado(citaEdicion.clientes || null);
        setServiciosSeleccionados(
          citaEdicion.citas_servicios?.map(cs => ({
            ...cs.servicios,
            precio_cobrado: cs.precio_cobrado
          })) || []
        );
      } else {
        // Parsear fechaPreseleccionada que puede venir con hora (ej: 2026-07-19T10:30:00)
        let fechaInicial = new Date().toISOString().split('T')[0];
        let horaInicial = '09:00';
        
        if (fechaPreseleccionada) {
          if (fechaPreseleccionada.includes('T')) {
            fechaInicial = fechaPreseleccionada.split('T')[0];
            horaInicial = fechaPreseleccionada.split('T')[1].slice(0, 5);
          } else {
            fechaInicial = fechaPreseleccionada;
          }
        }

        // Reset
        setDatosCita({
          cliente_id: '',
          fecha: fechaInicial,
          hora_inicio: horaInicial,
          hora_fin: calcularHoraFin(horaInicial, 60),
          estado: 'pendiente',
          notas: '',
          total_estimado: 0
        });
        setClienteSeleccionado(null);
        setServiciosSeleccionados([]);
      }
      setErrores({});
    }
  }, [abierto, citaEdicion, fechaPreseleccionada]);

  // Autocalcular total y hora_fin cuando cambian los servicios
  useEffect(() => {
    if (!abierto) return;

    let duracionTotal = 0;
    let totalPrecio = 0;

    serviciosSeleccionados.forEach(s => {
      duracionTotal += s.duracion_minutos || 0;
      totalPrecio += parseFloat(s.precio_cobrado) || 0;
    });

    const nuevaHoraFin = calcularHoraFin(datosCita.hora_inicio, duracionTotal || 60); // min 60 mins si no hay servicios

    setDatosCita(prev => ({
      ...prev,
      hora_fin: nuevaHoraFin,
      total_estimado: totalPrecio
    }));

  }, [serviciosSeleccionados, datosCita.hora_inicio, abierto]);


  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatosCita(prev => ({ ...prev, [name]: value }));
    if (errores[name]) setErrores(prev => ({ ...prev, [name]: null }));
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();

    // Sincronizar el id del cliente
    const payload = { ...datosCita, cliente_id: clienteSeleccionado?.id || '' };

    if (payload.estado === 'completada' && citaEdicion?.estado_pago !== 'pagada') {
      toast.error('Para completar y cobrar la cita, ciérrala y usa el selector de estado en el panel de detalles.');
      return;
    }

    const errs = validarCita(payload, serviciosSeleccionados);
    if (Object.keys(errs).length > 0) {
      setErrores(errs);
      toast.error('Revisa los errores en el formulario.');
      return;
    }

    try {
      await alGuardar(payload, serviciosSeleccionados, usuario?.id);
    } catch (error) {
      // El error se maneja y se muestra el toast en PaginaAgenda
    }
  };

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={citaEdicion ? 'Editar Cita' : 'Nueva Cita'}
      maxWidth="max-w-2xl"
    >
      <form onSubmit={manejarEnvio} className="flex flex-col gap-6">

        {/* Sección Cliente */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">Cliente *</label>
          <BuscadorClienteInteligente
            clienteSeleccionado={clienteSeleccionado}
            onSelectCliente={(c) => {
              setClienteSeleccionado(c);
              if (errores.cliente_id) setErrores(prev => ({ ...prev, cliente_id: null }));
            }}
            onClear={() => setClienteSeleccionado(null)}
          />
          {errores.cliente_id && <span className="text-xs text-[var(--color-error)]">{errores.cliente_id}</span>}
        </div>

        {/* Sección Servicios */}
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">Servicios *</label>
          <SelectorServiciosMultiple
            serviciosSeleccionados={serviciosSeleccionados}
            onCambioServicios={(nuevos) => {
              setServiciosSeleccionados(nuevos);
              if (errores.servicios) setErrores(prev => ({ ...prev, servicios: null }));
            }}
          />
          {errores.servicios && <span className="text-xs text-[var(--color-error)]">{errores.servicios}</span>}
        </div>

        {/* Sección Fecha y Hora */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">Fecha *</label>
            <div className="relative">
              <CalendarDays className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-texto-secundario)]" />
              <input
                type="date"
                name="fecha"
                value={datosCita.fecha}
                onChange={manejarCambio}
                className={`w-full rounded-xl border bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-texto-principal)] transition-colors focus:outline-none focus:ring-1 ${errores.fecha ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]' : 'border-[var(--color-bordes)] focus:border-[var(--color-principal)] focus:ring-[var(--color-principal)]'
                  }`}
              />
            </div>
            {errores.fecha && <span className="text-xs text-[var(--color-error)]">{errores.fecha}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">Hora Inicio *</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-texto-secundario)]" />
              <input
                type="time"
                name="hora_inicio"
                value={datosCita.hora_inicio}
                onChange={manejarCambio}
                className={`w-full rounded-xl border bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-texto-principal)] transition-colors focus:outline-none focus:ring-1 ${errores.hora_inicio ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]' : 'border-[var(--color-bordes)] focus:border-[var(--color-principal)] focus:ring-[var(--color-principal)]'
                  }`}
              />
            </div>
            {errores.hora_inicio && <span className="text-xs text-[var(--color-error)]">{errores.hora_inicio}</span>}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">
              Hora Fin <span className="text-xs font-normal text-[var(--color-texto-secundario)]">(Autocalculado)</span>
            </label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-texto-secundario)]" />
              <input
                type="time"
                name="hora_fin"
                value={datosCita.hora_fin}
                onChange={manejarCambio}
                className={`w-full rounded-xl border bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-texto-principal)] transition-colors focus:outline-none focus:ring-1 ${errores.hora_fin ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]' : 'border-[var(--color-bordes)] focus:border-[var(--color-principal)] focus:ring-[var(--color-principal)]'
                  }`}
              />
            </div>
            {errores.hora_fin && <span className="text-xs text-[var(--color-error)]">{errores.hora_fin}</span>}
          </div>
        </div>

        {/* Sección Estado y Notas */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            label="Estado"
            name="estado"
            value={datosCita.estado}
            onChange={manejarCambio}
            opciones={[
              { valor: 'pendiente', etiqueta: 'Pendiente' },
              { valor: 'completada', etiqueta: 'Completada' },
              { valor: 'cancelada', etiqueta: 'Cancelada' },
            ]}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">Total Estimado (COP)</label>
            <input
              type="text"
              readOnly
              value={new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(datosCita.total_estimado)}
              className="w-full cursor-not-allowed rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)]/50 py-2.5 px-4 text-sm font-semibold text-[var(--color-texto-principal)] opacity-80"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">Notas Adicionales</label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 h-4 w-4 text-[var(--color-texto-secundario)]" />
            <textarea
              name="notas"
              value={datosCita.notas}
              onChange={manejarCambio}
              placeholder="Alguna preferencia del cliente, alergias, o detalles importantes..."
              rows={3}
              className="w-full resize-none rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-3 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
            />
          </div>
        </div>

        {/* Botones */}
        <div className="mt-2 flex justify-between gap-3 border-t border-[var(--color-bordes)] pt-4">
          <div>
            {citaEdicion && citaEdicion.estado_pago !== 'pagada' && (
              <Boton 
                type="button" 
                variante="secundario" 
                onClick={() => setModalCobroAbierto(true)}
                claseExtra="text-emerald-600 border-emerald-200 hover:bg-emerald-50 dark:border-emerald-900/50 dark:hover:bg-emerald-900/20"
              >
                Cobrar Cita
              </Boton>
            )}
          </div>
          <div className="flex justify-end gap-3">
            <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={cargando}>
              Cancelar
            </Boton>
            <Boton type="submit" variante="primario" cargando={cargando} claseExtra="gap-2">
              <CheckCircle2 className="h-4 w-4" />
              {citaEdicion ? 'Guardar Cambios' : 'Agendar Cita'}
            </Boton>
          </div>
        </div>
      </form>

      {/* Submodal de Cobro */}
      <ModalCobrarCita 
        abierto={modalCobroAbierto}
        alCerrar={() => setModalCobroAbierto(false)}
        cita={citaEdicion}
        onCobroExitoso={() => {
          // El cobro fue exitoso. Idealmente recargaríamos la cita aquí.
          alCerrar(); // Cierra el ModalCita entero (esto dispara la recarga del calendario)
        }}
      />
    </Modal>
  );
};
