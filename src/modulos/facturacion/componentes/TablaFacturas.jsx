import { useState } from 'react';
import { Receipt, Send, Wallet } from '@/tema/vanessa/iconos';
import { Insignia } from '@/componentes/ui/Insignia';
import { ModalVistaRecibo } from './ModalVistaRecibo';
import { formatearMoneda, formatearFecha, numerarRecibo, etiquetaMetodoPago } from '../utilidades/generadorRecibo';

export const TablaFacturas = ({ pagos = [], cargando = false }) => {
  const [pagoSeleccionado, setPagoSeleccionado] = useState(null);

  if (cargando) {
    return (
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-16 animate-pulse rounded-xl bg-[var(--color-fondo-secundario)]" />
        ))}
      </div>
    );
  }

  if (pagos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-16 text-center animate-[fadeIn_0.3s_ease-out]">
        <Wallet className="mb-3 h-12 w-12 text-[var(--color-texto-secundario)] opacity-40" />
        <h3 className="text-lg font-medium text-[var(--color-texto-principal)]">Sin pagos registrados</h3>
        <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
          Los recibos aparecerán aquí una vez que se registren pagos.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)]">
              <tr>
                <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Nro</th>
                <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Fecha</th>
                <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Cliente</th>
                <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Servicios</th>
                <th className="px-5 py-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Método</th>
                <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Total</th>
                <th className="px-5 py-3 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">Recibo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-bordes)]/50">
              {pagos.map((pago) => {
                const cliente = pago.clientes || {};
                const servicios = pago.citas?.citas_servicios || [];
                const serviciosTexto = servicios.map((cs) => cs.servicios?.nombre).filter(Boolean).join(', ') || '—';
                const transacciones = pago.transacciones_caja || [];
                const metodos = [...new Set(transacciones.map((t) => t.metodo))];

                return (
                  <tr
                    key={pago.id}
                    className="transition-colors hover:bg-[var(--color-fondo-secundario)]/60"
                  >
                    {/* Nro de recibo */}
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-principal)]/10 px-2.5 py-1 text-xs font-bold text-[var(--color-principal)]">
                        <Receipt className="h-3.5 w-3.5" />
                        {numerarRecibo(pago.id)}
                      </span>
                    </td>

                    {/* Fecha */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-[var(--color-texto-principal)]">
                          {formatearFecha(pago.creado_en)}
                        </span>
                        <span className="text-xs text-[var(--color-texto-secundario)]">
                          {new Date(pago.creado_en).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>

                    {/* Cliente */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col">
                        <span className="font-medium text-[var(--color-texto-principal)]">
                          {`${cliente.nombre || ''} ${cliente.apellidos || ''}`.trim() || '—'}
                        </span>
                        {cliente.whatsapp && (
                          <span className="text-xs text-[var(--color-texto-secundario)]">
                            {cliente.whatsapp}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Servicios */}
                    <td className="px-5 py-4 max-w-xs">
                      <span className="line-clamp-2 text-[var(--color-texto-secundario)]">
                        {serviciosTexto}
                      </span>
                    </td>

                    {/* Método de pago */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-0.5">
                        {metodos.length > 0 ? (
                          metodos.map((m) => (
                            <span key={m} className="text-xs text-[var(--color-texto-secundario)] capitalize">
                              {etiquetaMetodoPago(m)}
                            </span>
                          ))
                        ) : (
                          <span className="text-xs text-[var(--color-texto-secundario)]">—</span>
                        )}
                      </div>
                    </td>

                    {/* Total */}
                    <td className="px-5 py-4 text-right">
                      <span className="text-base font-bold text-emerald-500">
                        {formatearMoneda(pago.monto_total)}
                      </span>
                      {pago.anulado && (
                        <Insignia estado="inactivo" className="mt-1" />
                      )}
                    </td>

                    {/* Acción: Ver recibo */}
                    <td className="px-5 py-4 text-right">
                      <button
                        onClick={() => setPagoSeleccionado(pago)}
                        title="Ver y enviar recibo"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-3 py-1.5 text-xs font-medium text-[var(--color-texto-secundario)] transition-all hover:border-[var(--color-principal)] hover:bg-[var(--color-principal)]/5 hover:text-[var(--color-principal)]"
                      >
                        <Send className="h-3.5 w-3.5" />
                        Recibo
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal del recibo */}
      <ModalVistaRecibo
        abierto={!!pagoSeleccionado}
        alCerrar={() => setPagoSeleccionado(null)}
        pago={pagoSeleccionado}
      />
    </>
  );
};

export default TablaFacturas;
