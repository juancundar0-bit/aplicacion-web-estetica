import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Modal } from '@/componentes/ui/Modal';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { CheckCircle2, ArrowDownRight, ArrowUpRight } from '@/tema/vanessa/iconos';

export const ModalTransaccionLibre = ({ abierto, alCerrar, caja, registrarTransaccion, procesandoPadre }) => {
  const [tipo, setTipo] = useState('egreso');
  const [categoria, setCategoria] = useState('insumos');
  const [monto, setMonto] = useState('');
  const [metodo, setMetodo] = useState('efectivo');
  const [notas, setNotas] = useState('');
  const [procesando, setProcesando] = useState(false);

  useEffect(() => {
    if (abierto) {
      setTipo('egreso');
      setCategoria('insumos');
      setMonto('');
      setMetodo('efectivo');
      setNotas('');
    }
  }, [abierto]);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    if (!caja) {
      toast.error('No hay ninguna caja abierta.');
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
        tipo,
        categoria,
        monto: montoNum,
        metodo,
        notas: notas.trim()
      });
      
      toast.success('Transacción registrada exitosamente');
      alCerrar();
    } catch (error) {
      toast.error(error.message || 'Error al procesar la transacción');
    } finally {
      setProcesando(false);
    }
  };

  const getCategoriasPorTipo = () => {
    if (tipo === 'egreso') {
      return [
        { valor: 'insumos', etiqueta: 'Compra de Insumos' },
        { valor: 'servicios_publicos', etiqueta: 'Servicios Públicos' },
        { valor: 'nomina', etiqueta: 'Pago de Nómina / Comisiones' },
        { valor: 'reembolso', etiqueta: 'Reembolso a Cliente' },
        { valor: 'otros_egresos', etiqueta: 'Otros Egresos' }
      ];
    }
    return [
      { valor: 'venta_productos', etiqueta: 'Venta de Productos' },
      { valor: 'ajuste', etiqueta: 'Ajuste de Caja' },
      { valor: 'otros_ingresos', etiqueta: 'Otros Ingresos' }
    ];
  };

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo="Registrar Transacción"
      maxWidth="max-w-md"
    >
      <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
        
        {/* Selector de Tipo usando un diseño visual de botones (Ingreso vs Egreso) */}
        <div className="flex rounded-xl bg-[var(--color-fondo-secundario)] p-1 border border-[var(--color-bordes)]">
          <button
            type="button"
            onClick={() => { setTipo('egreso'); setCategoria('insumos'); }}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors ${
              tipo === 'egreso' 
                ? 'bg-rose-50 text-rose-700 shadow-sm border border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-800/50' 
                : 'text-[var(--color-texto-secundario)] hover:text-[var(--color-texto-principal)]'
            }`}
          >
            <ArrowDownRight className="w-4 h-4" />
            Egreso
          </button>
          <button
            type="button"
            onClick={() => { setTipo('ingreso'); setCategoria('venta_productos'); }}
            className={`flex-1 flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors ${
              tipo === 'ingreso' 
                ? 'bg-emerald-50 text-emerald-700 shadow-sm border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50' 
                : 'text-[var(--color-texto-secundario)] hover:text-[var(--color-texto-principal)]'
            }`}
          >
            <ArrowUpRight className="w-4 h-4" />
            Ingreso
          </button>
        </div>

        <Select
          label="Categoría *"
          name="categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
          opciones={getCategoriasPorTipo()}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">Monto *</label>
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
        </div>

        <Select
          label="Método de Pago / Origen *"
          name="metodo"
          value={metodo}
          onChange={(e) => setMetodo(e.target.value)}
          opciones={[
            { valor: 'efectivo', etiqueta: 'Efectivo' },
            { valor: 'transferencia', etiqueta: 'Transferencia Bancaria' },
            { valor: 'tarjeta', etiqueta: 'Tarjeta' },
            { valor: 'nequi', etiqueta: 'Nequi' },
            { valor: 'daviplata', etiqueta: 'Daviplata' },
            { valor: 'otro', etiqueta: 'Otro' }
          ]}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">Notas o Motivo *</label>
          <textarea
            required
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Ej: Pago de luz mes agosto..."
            rows={2}
            className="w-full resize-none rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 px-3 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
          />
        </div>

        <div className="mt-4 flex justify-end gap-3 border-t border-[var(--color-bordes)] pt-4">
          <Boton type="button" variante="fantasma" onClick={alCerrar} disabled={procesando || procesandoPadre}>
            Cancelar
          </Boton>
          <Boton 
            type="submit" 
            variante={tipo === 'ingreso' ? 'primario' : 'peligro'} 
            cargando={procesando || procesandoPadre} 
            claseExtra="gap-2"
          >
            <CheckCircle2 className="h-4 w-4" />
            Registrar {tipo === 'ingreso' ? 'Ingreso' : 'Egreso'}
          </Boton>
        </div>
      </form>
    </Modal>
  );
};
