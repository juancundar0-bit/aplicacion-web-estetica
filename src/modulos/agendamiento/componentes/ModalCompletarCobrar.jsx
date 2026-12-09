import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '@/componentes/ui/Modal';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { CheckCircle2, User, Scissors, AlertCircle } from '@/tema/vanessa/iconos';
import { useCaja } from '@/modulos/caja/ganchos/useCaja';
import { lealtadServicio } from '../servicios/lealtadServicio';

const formatearPrecio = (v) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(v ?? 0);

const METODOS = [
  { valor: 'efectivo',      etiqueta: 'Efectivo' },
  { valor: 'transferencia', etiqueta: 'Transferencia Bancaria' },
  { valor: 'tarjeta',       etiqueta: 'Tarjeta (Datafono)' },
  { valor: 'nequi',         etiqueta: 'Nequi' },
  { valor: 'daviplata',     etiqueta: 'Daviplata' },
];

/* ---------------------------------------------------------------
   Mini barra de progreso de lealtad (para el modal)
   --------------------------------------------------------------- */
const BarraLealtadModal = ({ visitas: _visitas, sigVisita, aplica }) => {
  const ciclo    = ((sigVisita - 1) % 10) || (aplica ? 10 : 0);
  const pct      = aplica ? 100 : Math.round((ciclo / 10) * 100);
  const colorBar = aplica ? '#10B981' : 'var(--color-principal)';

  return (
    <div className="rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-3 text-xs">
      <div className="mb-1.5 flex items-center justify-between">
        <span className="font-semibold text-[var(--color-texto-secundario)]">Programa de Fidelidad</span>
        <span className="font-bold" style={{ color: colorBar }}>{ciclo}/10 visitas</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--color-bordes)]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: colorBar }}
        />
      </div>
      <p className="mt-1.5 text-[var(--color-texto-secundario)]">
        {aplica
          ? '🎉 ¡Aplica 50% descuento de fidelidad!'
          : `🎁 Faltan ${10 - ciclo} visitas para el próximo beneficio.`}
      </p>
    </div>
  );
};

/* ================================================================
   ModalCompletarCobrar
   ================================================================ */
export const ModalCompletarCobrar = ({ abierto, alCerrar, cita, onCompletado }) => {
  const { caja, cargarCajaActual } = useCaja();

  const [metodo, setMetodo]         = useState('efectivo');
  const [procesando, setProcesando] = useState(false);
  const [lealtad, setLealtad]       = useState(null);
  const [cargandoLealtad, setCargandoLealtad] = useState(false);

  useEffect(() => {
    if (!abierto || !cita) return;
    cargarCajaActual();
    setMetodo('efectivo');
    setLealtad(null);

    // Consultar estado de lealtad desde la BD (nunca desde el frontend)
    if (cita.cliente_id) {
      setCargandoLealtad(true);
      lealtadServicio.obtenerEstadoLealtad(cita.cliente_id)
        .then(setLealtad)
        .catch(() => setLealtad(null))
        .finally(() => setCargandoLealtad(false));
    }
  }, [abierto, cita, cargarCajaActual]);

  if (!cita) return null;

  const totalOriginal = cita.total_estimado || 0;
  const aplicaFidelidad = lealtad?.aplica_beneficio === true;
  const montoDescuento  = aplicaFidelidad ? Math.round(totalOriginal * 0.5) : 0;
  const totalACobrar    = totalOriginal - montoDescuento;

  const manejarCobro = async (e) => {
    e.preventDefault();
    if (!caja) {
      toast.error('Debes abrir la caja primero para poder cobrar.');
      return;
    }

    setProcesando(true);
    try {
      const datosFidelidad = aplicaFidelidad
        ? {
            montoDescuento,
            porcentajeDescuento: 50,
            tipoDescuento: 'fidelidad',
            detallesDescuento: {
              programa: 'fidelidad',
              ciclo: Math.ceil(lealtad.visita_numero_siguiente / 10),
              visita: lealtad.visita_numero_siguiente,
              porcentaje: 50
            }
          }
        : {};

      await onCompletado(cita.id, caja.id, totalACobrar, metodo, datosFidelidad);
      alCerrar();
    } catch (error) {
      toast.error(error.message || 'Error al completar y cobrar la cita');
    } finally {
      setProcesando(false);
    }
  };

  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Completar y Cobrar Cita" maxWidth="max-w-md">
      {!caja ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/50 dark:bg-rose-900/20">
          <AlertCircle className="mx-auto mb-3 h-8 w-8 text-rose-500" />
          <h3 className="mb-2 text-lg font-medium text-rose-800 dark:text-rose-400">Caja Cerrada</h3>
          <p className="text-sm text-rose-600 dark:text-rose-300">
            Debes tener una jornada de caja abierta para registrar el pago.
          </p>
          <Boton type="button" variante="fantasma" onClick={alCerrar} claseExtra="mt-4">Cancelar</Boton>
        </div>
      ) : (
        <form onSubmit={manejarCobro} className="flex flex-col gap-4">

          {/* Cliente */}
          <div className="flex items-center gap-3 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-principal)]/10 text-[var(--color-principal)]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[var(--color-texto-principal)]">
                {cita.clientes?.nombre} {cita.clientes?.apellidos}
              </p>
              <p className="text-xs text-[var(--color-texto-secundario)]">{cita.fecha}</p>
            </div>
          </div>

          {/* Servicios */}
          {cita.citas_servicios?.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--color-texto-secundario)]">
                <Scissors className="h-3.5 w-3.5" />
                Servicios
              </p>
              <ul className="flex flex-col gap-1.5">
                {cita.citas_servicios.map((cs, i) => (
                  <li key={i} className="flex items-center justify-between rounded-lg bg-[var(--color-fondo-secundario)] px-3 py-2 text-xs">
                    <span className="text-[var(--color-texto-principal)]">{cs.servicios?.nombre}</span>
                    <span className="font-semibold text-[var(--color-principal)]">{formatearPrecio(cs.precio_cobrado)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Bloque de totales */}
          <div className="rounded-xl border border-[var(--color-bordes)] overflow-hidden">
            {aplicaFidelidad && (
              <>
                <div className="flex items-center justify-between bg-[var(--color-fondo-secundario)] px-4 py-2.5 text-sm">
                  <span className="text-[var(--color-texto-secundario)]">Subtotal</span>
                  <span className="text-[var(--color-texto-secundario)] line-through">{formatearPrecio(totalOriginal)}</span>
                </div>
                <div className="flex items-center justify-between bg-emerald-500/10 px-4 py-2.5 text-sm border-t border-emerald-500/20">
                  <span className="font-medium text-emerald-600 dark:text-emerald-400">🎉 Descuento Fidelidad (50%)</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">-{formatearPrecio(montoDescuento)}</span>
                </div>
              </>
            )}
            <div className="flex items-center justify-between bg-[var(--color-tarjetas)] px-4 py-4">
              <span className="text-sm font-medium text-[var(--color-texto-secundario)]">Total a Cobrar</span>
              <span className={`text-xl font-bold ${aplicaFidelidad ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--color-principal)]'}`}>
                {formatearPrecio(totalACobrar)}
              </span>
            </div>
          </div>

          {/* Progreso de lealtad */}
          {cargandoLealtad ? (
            <div className="text-center text-xs text-[var(--color-texto-secundario)]">Verificando programa de fidelidad...</div>
          ) : lealtad ? (
            <BarraLealtadModal
              visitas={lealtad.total_visitas_pagadas}
              sigVisita={lealtad.visita_numero_siguiente}
              aplica={aplicaFidelidad}
            />
          ) : null}

          <Select
            label="Método de Pago"
            name="metodo"
            value={metodo}
            onChange={(e) => setMetodo(e.target.value)}
            opciones={METODOS}
          />

          <div className="flex justify-end gap-3 border-t border-[var(--color-bordes)] pt-4">
            <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={procesando}>Cancelar</Boton>
            <Boton
              type="submit"
              variante="primario"
              cargando={procesando}
              claseExtra={`gap-2 ${aplicaFidelidad ? 'bg-emerald-600 hover:bg-emerald-700 border-emerald-600' : ''} text-white`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {aplicaFidelidad ? 'Completar con Descuento 🎉' : 'Completar y Cobrar'}
            </Boton>
          </div>
        </form>
      )}
    </Modal>
  );
};
