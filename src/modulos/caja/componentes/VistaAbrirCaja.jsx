import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { DollarSign, CheckCircle2 } from '@/tema/vanessa/iconos';
import { Boton } from '@/componentes/ui/Boton';

export const VistaAbrirCaja = ({ onAbrir, cargando }) => {
  const [saldoInicial, setSaldoInicial] = useState('0');

  const manejarEnvio = async (e) => {
    e.preventDefault();
    const monto = parseFloat(saldoInicial);
    if (isNaN(monto) || monto < 0) {
      toast.error('El saldo inicial debe ser mayor o igual a 0');
      return;
    }
    
    try {
      await onAbrir(monto);
      toast.success('Caja abierta correctamente');
    } catch (error) {
      toast.error(error.message || 'Error al abrir la caja');
    }
  };

  return (
    <section className="flex flex-col items-center justify-center py-10 animate-[fadeIn_0.3s_ease-out]">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-sm">
        <DollarSign className="h-10 w-10 text-[var(--color-principal)]" />
      </div>
      <h2 className="mb-3 text-2xl font-semibold text-[var(--color-texto-principal)]">Abrir Caja Diaria</h2>
      <p className="max-w-md text-center text-[var(--color-texto-secundario)] mb-8">
        No hay ninguna caja abierta. Para registrar cobros y movimientos, debes abrir una nueva jornada de caja.
      </p>

      <form onSubmit={manejarEnvio} className="w-full max-w-sm p-6 rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-sm">
        <div className="mb-6">
          <label htmlFor="saldoInicial" className="mb-2 block text-sm font-medium text-[var(--color-texto-principal)]">
            Saldo Inicial en Efectivo
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-texto-secundario)]">
              $
            </span>
            <input
              id="saldoInicial"
              type="number"
              min="0"
              step="1000"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(e.target.value)}
              className="w-full rounded-xl border border-[var(--color-bordes)] bg-transparent p-3 pl-8 text-[var(--color-texto-principal)] transition-colors focus:border-[var(--color-principal)] focus:outline-none"
              placeholder="0"
              required
            />
          </div>
        </div>

        <Boton 
          type="submit" 
          variante="primario" 
          className="w-full justify-center"
          cargando={cargando}
          icono={<CheckCircle2 className="w-5 h-5" />}
        >
          Confirmar Apertura
        </Boton>
      </form>
    </section>
  );
};
