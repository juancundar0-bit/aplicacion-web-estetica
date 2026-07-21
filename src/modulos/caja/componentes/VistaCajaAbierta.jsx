import { useMemo } from 'react';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Wallet, 
  Lock,
  Plus
} from 'lucide-react'; // Usamos lucide-react directo si iconos.js no los tiene todos
import { Boton } from '@/componentes/ui/Boton';

export const VistaCajaAbierta = ({ caja, transacciones, onCerrarCaja, onNuevaTransaccion }) => {

  const { ingresos, egresos, saldoActual } = useMemo(() => {
    let ing = 0;
    let egr = 0;
    
    transacciones.forEach(t => {
      const monto = Number(t.monto);
      if (t.tipo === 'ingreso') {
        ing += monto;
      } else if (t.tipo === 'egreso') {
        egr += monto;
      }
    });
    
    const saldoInicial = Number(caja?.saldo_inicial || 0);
    
    return {
      ingresos: ing,
      egresos: egr,
      saldoActual: saldoInicial + ing - egr
    };
  }, [caja, transacciones]);

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(valor);
  };

  return (
    <div className="animate-[fadeIn_0.3s_ease-out]">
      <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold text-[var(--color-texto-principal)]">Caja Abierta</h2>
          <p className="text-sm text-[var(--color-texto-secundario)]">
            Abierta el {new Date(caja.fecha_apertura).toLocaleDateString()} a las {new Date(caja.fecha_apertura).toLocaleTimeString()}
          </p>
        </div>
        <div className="flex gap-3">
          <Boton 
            variante="primario" 
            icono={<Plus className="w-5 h-5" />}
            onClick={onNuevaTransaccion}
          >
            Transacción
          </Boton>
          <Boton 
            variante="peligro" 
            icono={<Lock className="w-5 h-5" />}
            onClick={() => onCerrarCaja(saldoActual)}
          >
            Cerrar Caja
          </Boton>
        </div>
      </div>

      {/* Tarjetas de Métricas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-[var(--color-fondo-app)] rounded-lg">
              <Wallet className="w-5 h-5 text-[var(--color-texto-secundario)]" />
            </div>
            <h3 className="font-medium text-[var(--color-texto-secundario)] text-sm">Saldo Inicial</h3>
          </div>
          <p className="text-2xl font-semibold text-[var(--color-texto-principal)]">
            {formatoMoneda(caja.saldo_inicial)}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
              <ArrowUpRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="font-medium text-[var(--color-texto-secundario)] text-sm">Ingresos</h3>
          </div>
          <p className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400">
            {formatoMoneda(ingresos)}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-rose-50 dark:bg-rose-900/20 rounded-lg">
              <ArrowDownRight className="w-5 h-5 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="font-medium text-[var(--color-texto-secundario)] text-sm">Egresos</h3>
          </div>
          <p className="text-2xl font-semibold text-rose-600 dark:text-rose-400">
            {formatoMoneda(egresos)}
          </p>
        </div>

        <div className="rounded-2xl border border-[var(--color-principal)] bg-[var(--color-tarjetas)] p-5 shadow-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-principal)] opacity-10 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <div className="flex items-center gap-3 mb-2 relative z-10">
            <div className="p-2 bg-[var(--color-principal)]/10 rounded-lg">
              <Wallet className="w-5 h-5 text-[var(--color-principal)]" />
            </div>
            <h3 className="font-medium text-[var(--color-texto-secundario)] text-sm">Saldo Actual</h3>
          </div>
          <p className="text-3xl font-bold text-[var(--color-principal)] relative z-10">
            {formatoMoneda(saldoActual)}
          </p>
        </div>
      </div>

      {/* Historial Reciente */}
      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-sm overflow-hidden">
        <div className="p-5 border-b border-[var(--color-bordes)]">
          <h3 className="font-medium text-[var(--color-texto-principal)]">Movimientos de la Jornada</h3>
        </div>
        
        {transacciones.length === 0 ? (
          <div className="p-10 text-center text-[var(--color-texto-secundario)]">
            <p>Aún no hay transacciones en esta jornada.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
              <thead className="bg-[var(--color-fondo-app)] text-[var(--color-texto-secundario)]">
                <tr>
                  <th className="px-5 py-3 font-medium">Hora</th>
                  <th className="px-5 py-3 font-medium">Tipo</th>
                  <th className="px-5 py-3 font-medium">Categoría</th>
                  <th className="px-5 py-3 font-medium">Método</th>
                  <th className="px-5 py-3 font-medium">Detalle</th>
                  <th className="px-5 py-3 font-medium text-right">Monto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-bordes)]">
                {transacciones.map((t) => {
                  const tieneFidelidad = t.pagos?.tipo_descuento === 'fidelidad';
                  const nombreCliente  = t.pagos?.clientes ? `${t.pagos.clientes.nombre} ${t.pagos.clientes.apellidos}` : null;
                  return (
                    <tr key={t.id} className="hover:bg-[var(--color-fondo-app)]/50 transition-colors">
                      <td className="px-5 py-3 text-[var(--color-texto-secundario)]">
                        {new Date(t.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
                          t.tipo === 'ingreso' 
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                        }`}>
                          {t.tipo.charAt(0).toUpperCase() + t.tipo.slice(1)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-[var(--color-texto-principal)]">
                        {t.categoria.replace('_', ' ')}
                      </td>
                      <td className="px-5 py-3 text-[var(--color-texto-secundario)] capitalize">
                        {t.metodo}
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex flex-col gap-0.5">
                          {nombreCliente && (
                            <span className="text-xs text-[var(--color-texto-principal)]">{nombreCliente}</span>
                          )}
                          {tieneFidelidad && (
                            <span className="inline-flex w-fit items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
                              🎁 Descuento Fidelidad
                            </span>
                          )}
                        </div>
                      </td>
                      <td className={`px-5 py-3 text-right font-medium ${
                        t.tipo === 'ingreso' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}>
                        {t.tipo === 'ingreso' ? '+' : '-'}{formatoMoneda(t.monto)}
                        {tieneFidelidad && t.pagos?.monto_descuento > 0 && (
                          <div className="text-[10px] text-amber-600 dark:text-amber-400 text-right">
                            (dto: -{formatoMoneda(t.pagos.monto_descuento)})
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
