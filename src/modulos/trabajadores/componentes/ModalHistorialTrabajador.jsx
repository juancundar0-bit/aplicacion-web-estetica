import { useState, useEffect } from 'react';
import { X, DollarSign, Users, Scissors, TrendingUp } from '@/tema/vanessa/iconos';
import { trabajadoresServicio } from '../servicios/trabajadoresServicio';

export const ModalHistorialTrabajador = ({ abierto, alCerrar, trabajador }) => {
  const [resumen, setResumen] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (abierto && trabajador) {
      cargarDatos();
    }
  }, [abierto, trabajador]);

  const cargarDatos = async () => {
    try {
      setCargando(true);
      const [dataResumen, dataHistorial] = await Promise.all([
        trabajadoresServicio.obtenerResumenTrabajador(trabajador.id),
        trabajadoresServicio.obtenerHistorialTrabajador(trabajador.id)
      ]);
      setResumen(dataResumen);
      setHistorial(dataHistorial);
    } catch (error) {
      console.error(error);
    } finally {
      setCargando(false);
    }
  };

  if (!abierto || !trabajador) return null;

  const formatoMoneda = (monto) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(monto);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
      <div className="flex w-full max-w-4xl max-h-[90vh] flex-col overflow-hidden rounded-2xl bg-[var(--color-fondo-principal)] shadow-2xl animate-[slideIn_0.2s_ease-out]">
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-[var(--color-bordes)] px-6 py-4 bg-[var(--color-tarjetas)] shrink-0">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-[var(--color-principal)]/10 flex items-center justify-center text-[var(--color-principal)] font-bold text-lg">
              {trabajador.nombre_completo.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-lg font-bold text-[var(--color-texto-principal)]">
                {trabajador.nombre_completo}
              </h2>
              <span className="text-xs text-[var(--color-texto-secundario)]">Ficha Clínica Laboral</span>
            </div>
          </div>
          <button
            onClick={alCerrar}
            className="rounded-full p-2 text-[var(--color-texto-secundario)] hover:bg-[var(--color-fondo-app)] hover:text-[var(--color-texto-principal)] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Contenido (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 bg-[var(--color-fondo-app)]">
          {cargando ? (
            <div className="py-20 text-center text-[var(--color-texto-secundario)]">
              Calculando estadísticas y cargando historial...
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              
              {/* Sección Resumen */}
              <div>
                <h3 className="text-sm font-bold text-[var(--color-texto-principal)] uppercase tracking-wider mb-4">
                  Rendimiento Global
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-[var(--color-tarjetas)] rounded-xl p-4 border border-[var(--color-bordes)] shadow-sm">
                    <div className="flex items-center gap-2 text-[var(--color-texto-secundario)] mb-2">
                      <Users className="h-4 w-4" />
                      <span className="text-xs font-semibold">Clientes Atendidos</span>
                    </div>
                    <span className="text-2xl font-bold text-[var(--color-texto-principal)]">{resumen?.clientes_atendidos || 0}</span>
                  </div>
                  
                  <div className="bg-[var(--color-tarjetas)] rounded-xl p-4 border border-[var(--color-bordes)] shadow-sm">
                    <div className="flex items-center gap-2 text-[var(--color-texto-secundario)] mb-2">
                      <Scissors className="h-4 w-4" />
                      <span className="text-xs font-semibold">Servicios Realizados</span>
                    </div>
                    <span className="text-2xl font-bold text-[var(--color-texto-principal)]">{resumen?.servicios_realizados || 0}</span>
                  </div>

                  <div className="bg-emerald-500/10 rounded-xl p-4 border border-emerald-500/20 shadow-sm">
                    <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-2">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-xs font-semibold">Total Vendido</span>
                    </div>
                    <span className="text-xl font-bold text-emerald-700 dark:text-emerald-400">
                      {formatoMoneda(resumen?.ventas_servicios || 0)}
                    </span>
                  </div>

                  <div className="bg-rose-500/10 rounded-xl p-4 border border-rose-500/20 shadow-sm">
                    <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 mb-2">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-xs font-semibold">Adelantos</span>
                    </div>
                    <span className="text-xl font-bold text-rose-700 dark:text-rose-400">
                      {formatoMoneda(resumen?.adelantos || 0)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Sección Historial Detallado */}
              <div>
                <h3 className="text-sm font-bold text-[var(--color-texto-principal)] uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>Historial de Actividad</span>
                  <span className="text-xs font-normal text-[var(--color-texto-secundario)] capitalize normal-case bg-[var(--color-tarjetas)] px-2 py-1 rounded-md border border-[var(--color-bordes)]">
                    {historial.length} movimientos
                  </span>
                </h3>
                
                <div className="bg-[var(--color-tarjetas)] rounded-xl border border-[var(--color-bordes)] shadow-sm overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-[var(--color-fondo-app)] text-[var(--color-texto-secundario)]">
                        <tr>
                          <th className="px-5 py-3 font-medium">Fecha</th>
                          <th className="px-5 py-3 font-medium">Tipo</th>
                          <th className="px-5 py-3 font-medium">Detalle</th>
                          <th className="px-5 py-3 font-medium">Cliente</th>
                          <th className="px-5 py-3 font-medium text-right">Monto</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--color-bordes)]">
                        {historial.length === 0 ? (
                          <tr>
                            <td colSpan="5" className="px-5 py-8 text-center text-[var(--color-texto-secundario)]">
                              No hay movimientos registrados para este trabajador.
                            </td>
                          </tr>
                        ) : (
                          historial.map((item, idx) => (
                            <tr key={idx} className="hover:bg-[var(--color-fondo-app)]/50 transition-colors">
                              <td className="px-5 py-3 text-[var(--color-texto-secundario)] whitespace-nowrap">
                                {new Date(item.fecha).toLocaleString([], { 
                                  year: 'numeric', month: 'short', day: '2-digit', 
                                  hour: '2-digit', minute: '2-digit' 
                                })}
                              </td>
                              <td className="px-5 py-3">
                                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  item.tipo_actividad === 'servicio' 
                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                                    : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                                }`}>
                                  {item.tipo_actividad}
                                </span>
                              </td>
                              <td className="px-5 py-3 text-[var(--color-texto-principal)]">
                                {item.descripcion || '-'}
                              </td>
                              <td className="px-5 py-3 text-[var(--color-texto-secundario)]">
                                {item.cliente_nombre || '-'}
                              </td>
                              <td className={`px-5 py-3 text-right font-bold ${
                                item.tipo_actividad === 'servicio' 
                                  ? 'text-emerald-600 dark:text-emerald-400' 
                                  : 'text-rose-600 dark:text-rose-400'
                              }`}>
                                {item.tipo_actividad === 'servicio' ? '+' : '-'}{formatoMoneda(item.monto)}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
