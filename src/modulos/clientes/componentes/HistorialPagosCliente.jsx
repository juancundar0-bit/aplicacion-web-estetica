import { useState, useEffect } from 'react';
import { cajaServicio } from '@/modulos/caja/servicios/cajaServicio';
import { Loader, Banknote, CalendarDays, CheckCircle2, Send } from '@/tema/vanessa/iconos';
import { ModalVistaRecibo } from '@/modulos/facturacion/componentes/ModalVistaRecibo';

export const HistorialPagosCliente = ({ clienteId }) => {
  const [pagos, setPagos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [pagoParaRecibo, setPagoParaRecibo] = useState(null);

  useEffect(() => {
    const cargarPagos = async () => {
      setCargando(true);
      setError(null);
      try {
        const data = await cajaServicio.obtenerHistorialPagosCliente(clienteId);
        setPagos(data || []);
      } catch (err) {
        console.error('Error cargando pagos del cliente:', err);
        setError('No se pudo cargar el historial de pagos. Revisa tu conexión.');
      } finally {
        setCargando(false);
      }
    };

    if (clienteId) {
      cargarPagos();
    }
  }, [clienteId]);

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0
    }).format(valor || 0);
  };

  if (cargando) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader className="h-6 w-6 animate-spin text-[var(--color-principal)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/50 dark:bg-rose-900/20">
        <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p>
      </div>
    );
  }

  if (pagos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-12 animate-[fadeIn_0.3s_ease-out]">
        <Banknote className="mb-3 h-10 w-10 text-[var(--color-texto-secundario)] opacity-50" />
        <h3 className="text-lg font-medium text-[var(--color-texto-principal)]">Sin historial financiero</h3>
        <p className="text-sm text-[var(--color-texto-secundario)]">
          El cliente aún no tiene pagos registrados en el sistema.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4 animate-[fadeIn_0.3s_ease-out]">
      <h3 className="text-lg font-semibold text-[var(--color-texto-principal)] mb-4">Historial de Pagos</h3>
      
      <div className="overflow-hidden rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[var(--color-fondo-app)] text-[var(--color-texto-secundario)] border-b border-[var(--color-bordes)]">
              <tr>
                <th className="px-5 py-3 font-medium">Fecha y Hora</th>
                <th className="px-5 py-3 font-medium">Cita Relacionada</th>
                <th className="px-5 py-3 font-medium">Detalle (Servicios)</th>
                <th className="px-5 py-3 font-medium">Método de Pago</th>
                <th className="px-5 py-3 font-medium text-right">Total Cobrado</th>
                <th className="px-5 py-3 font-medium text-right">Recibo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-bordes)]">
              {pagos.map((pago) => {
                const serviciosNombres = pago.citas?.citas_servicios?.map(cs => cs.servicios?.nombre).join(', ') || 'Sin servicios';
                const transacciones = pago.transacciones_caja || [];
                const metodosUsados = [...new Set(transacciones.map(t => t.metodo))].join(', ');
                
                return (
                  <tr key={pago.id} className="hover:bg-[var(--color-fondo-app)]/50 transition-colors">
                    <td className="px-5 py-4 align-top">
                      <div className="flex flex-col">
                        <span className="text-[var(--color-texto-principal)] font-medium">
                          {new Date(pago.creado_en).toLocaleDateString()}
                        </span>
                        <span className="text-[var(--color-texto-secundario)] text-xs">
                          {new Date(pago.creado_en).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-5 py-4 align-top">
                      {pago.cita_id ? (
                        <div className="flex items-center gap-2 text-[var(--color-texto-secundario)]">
                          <CalendarDays className="h-4 w-4" />
                          <span>{pago.citas?.fecha ? new Date(pago.citas.fecha).toLocaleDateString() : 'Cita'}</span>
                        </div>
                      ) : (
                        <span className="text-[var(--color-texto-secundario)]">Pago Independiente</span>
                      )}
                    </td>
                    <td className="px-5 py-4 align-top">
                      <span className="text-[var(--color-texto-principal)]">
                        {serviciosNombres}
                      </span>
                    </td>
                    <td className="px-5 py-4 align-top capitalize">
                      {metodosUsados || 'N/A'}
                    </td>
                    <td className="px-5 py-4 align-top text-right">
                      <div className="flex flex-col items-end gap-2">
                        <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-base">
                          {formatoMoneda(pago.monto_total)}
                        </span>
                        {pago.citas?.estado_pago === 'pagada' && (
                          <div className="flex items-center gap-1 text-xs text-emerald-600">
                            <CheckCircle2 className="h-3 w-3" />
                            Pagado Completo
                          </div>
                        )}
                      </div>
                    </td>
                    {/* Botón Ver Recibo */}
                    <td className="px-5 py-4 align-top text-right">
                      <button
                        onClick={() => setPagoParaRecibo(pago)}
                        title="Ver y enviar recibo"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-bordes)] px-3 py-1.5 text-xs font-medium text-[var(--color-texto-secundario)] transition-all hover:border-[var(--color-principal)] hover:bg-[var(--color-principal)]/5 hover:text-[var(--color-principal)]"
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
    </div>

    {/* Modal de recibo */}
      <ModalVistaRecibo
        abierto={!!pagoParaRecibo}
        alCerrar={() => setPagoParaRecibo(null)}
        pago={pagoParaRecibo}
      />
    </>
  );
};
