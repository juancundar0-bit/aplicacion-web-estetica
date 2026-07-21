import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '@/componentes/ui/Modal';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { useCaja } from '../ganchos/useCaja';
import { Banknote, CheckCircle2 } from '@/tema/vanessa/iconos';

export const ModalCobrarCita = ({ abierto, alCerrar, cita, onCobroExitoso }) => {
  const { caja, registrarTransaccion, cargando: cajaCargando, cargarCajaActual } = useCaja();
  
  const [metodo, setMetodo] = useState('efectivo');
  const [monto, setMonto] = useState('');
  const [notas, setNotas] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (abierto && cita) {
      cargarCajaActual();
      setMonto(cita.total_estimado?.toString() || '0');
      setMetodo('efectivo');
      setNotas('');
    }
  }, [abierto, cita, cargarCajaActual]);

  const manejarCobro = async (e) => {
    e.preventDefault();
    if (!caja) {
      toast.error('No hay ninguna caja abierta. Ve al módulo de Caja para abrir una jornada.');
      return;
    }

    const montoNum = parseFloat(monto);
    if (isNaN(montoNum) || montoNum <= 0) {
      toast.error('El monto debe ser mayor a 0');
      return;
    }

    setProcesando(true);
    try {
      await registrarTransaccion({
        cita_id: cita.id,
        cliente_id: cita.cliente_id,
        tipo: 'ingreso',
        categoria: 'pago_cita',
        monto: montoNum,
        metodo,
        notas: notas.trim()
      });
      
      toast.success('Cobro registrado exitosamente');
      if (onCobroExitoso) onCobroExitoso();
      alCerrar();
    } catch (error) {
      toast.error(error.message || 'Error al procesar el cobro');
    } finally {
      setProcesando(false);
    }
  };

  const getMetodoOpciones = () => [
    { valor: 'efectivo', etiqueta: 'Efectivo' },
    { valor: 'transferencia', etiqueta: 'Transferencia Bancaria' },
    { valor: 'tarjeta', etiqueta: 'Tarjeta (Datafono)' },
    { valor: 'nequi', etiqueta: 'Nequi' },
    { valor: 'daviplata', etiqueta: 'Daviplata' },
    { valor: 'otro', etiqueta: 'Otro' }
  ];

  if (!cita) return null;

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Cobrar Cita"
      maxWidth="max-w-md"
    >
      {!caja ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/50 dark:bg-rose-900/20">
          <h3 className="mb-2 text-lg font-medium text-rose-800 dark:text-rose-400">Caja Cerrada</h3>
          <p className="text-sm text-rose-600 dark:text-rose-300">
            Debes tener una jornada de caja abierta para poder registrar cobros.
          </p>
        </div>
      ) : (
        <form onSubmit={manejarCobro} className="flex flex-col gap-5">
          <div className="rounded-xl border border-[var(--color-principal)]/20 bg-[var(--color-principal)]/5 p-4 flex justify-between items-center">
            <span className="text-sm font-medium text-[var(--color-texto-secundario)]">Total a Cobrar</span>
            <span className="text-xl font-bold text-[var(--color-principal)]">
              {new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(cita.total_estimado)}
            </span>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">Monto Recibido *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-texto-secundario)]">$</span>
              <input
                type="number"
                required
                min="0.01"
                step="any"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                className="w-full rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 pl-8 pr-3 text-sm text-[var(--color-texto-principal)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
              />
            </div>
            {monto && parseFloat(monto) < cita.total_estimado && (
              <span className="text-xs text-amber-600 dark:text-amber-500">
                Se registrará como un pago parcial.
              </span>
            )}
          </div>

          <Select
            label="Método de Pago *"
            name="metodo"
            value={metodo}
            onChange={(e) => setMetodo(e.target.value)}
            opciones={getMetodoOpciones()}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">Notas (Opcional)</label>
            <textarea
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Ej: Referencia de transferencia..."
              rows={2}
              className="w-full resize-none rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 px-3 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
            />
          </div>

          <div className="mt-4 flex justify-end gap-3 border-t border-[var(--color-bordes)] pt-4">
            <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={procesando || cajaCargando}>
              Cancelar
            </Boton>
            <Boton type="submit" variante="primario" cargando={procesando || cajaCargando} claseExtra="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white">
              <CheckCircle2 className="h-4 w-4" />
              Procesar Pago
            </Boton>
          </div>
        </form>
      )}
    </Modal>
  );
};
