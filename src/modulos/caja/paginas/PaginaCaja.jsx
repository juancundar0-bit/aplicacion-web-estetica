import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { useCaja } from '../ganchos/useCaja';
import { VistaAbrirCaja } from '../componentes/VistaAbrirCaja';
import { VistaCajaAbierta } from '../componentes/VistaCajaAbierta';
import { ModalTransaccionLibre } from '../componentes/ModalTransaccionLibre';
import { useState } from 'react';

export const PaginaCaja = () => {
  const { 
    cargando, 
    error, 
    caja, 
    transacciones, 
    cargarCajaActual, 
    abrirCaja,
    cerrarCaja,
    registrarTransaccion
  } = useCaja();

  const [modalTransaccionAbierto, setModalTransaccionAbierto] = useState(false);

  useEffect(() => {
    cargarCajaActual();
  }, [cargarCajaActual]);

  if (cargando && !caja) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[var(--color-principal)]" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center dark:border-rose-900/50 dark:bg-rose-900/20">
        <h3 className="mb-2 text-lg font-medium text-rose-800 dark:text-rose-400">Error al cargar la caja</h3>
        <p className="text-sm text-rose-600 dark:text-rose-300">{error}</p>
        <button 
          onClick={cargarCajaActual}
          className="mt-4 rounded-lg bg-rose-100 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-200 dark:bg-rose-900/50 dark:text-rose-300 dark:hover:bg-rose-900"
        >
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto py-6">
      {!caja ? (
        <VistaAbrirCaja onAbrir={abrirCaja} cargando={cargando} />
      ) : (
        <VistaCajaAbierta 
          caja={caja} 
          transacciones={transacciones} 
          onCerrarCaja={cerrarCaja}
          onNuevaTransaccion={() => setModalTransaccionAbierto(true)}
        />
      )}

      {/* Modal para ingresos y egresos libres */}
      <ModalTransaccionLibre 
        abierto={modalTransaccionAbierto}
        alCerrar={() => setModalTransaccionAbierto(false)}
        caja={caja}
        registrarTransaccion={registrarTransaccion}
        procesandoPadre={cargando}
      />
    </div>
  );
};

export default PaginaCaja;
