import { useRef, useState } from 'react';
import { Send, Loader, ClipboardCopy } from '@/tema/vanessa/iconos';
import { Modal } from '@/componentes/ui/Modal';
import { toast } from 'react-hot-toast';
import { toBlob } from 'html-to-image';
import { etiquetaMetodoPago, numerarRecibo } from '../utilidades/generadorRecibo';
import ComprobanteProfesional from './ComprobanteProfesional';
import ComprobanteProfesionalPNG from './ComprobanteProfesionalPNG';

export const ModalVistaRecibo = ({ abierto = false, alCerrar = () => {}, pago = null }) => {
  const comprobantePNGRef = useRef(null);
  const [enviando, setEnviando] = useState(false);

  if (!abierto || !pago) return null;

  const cliente = pago.clientes || {};
  const servicios = pago.citas?.citas_servicios || [];
  const transacciones = pago.transacciones_caja || [];
  const metodos = [...new Set(transacciones.map((item) => item.metodo))]
    .map((metodo) => etiquetaMetodoPago(metodo))
    .filter(Boolean);

  const estadoPago = pago.anulado ? 'Anulado' : (pago.citas?.estado_pago === 'pagada' ? 'Pagado' : 'Por confirmar');

  const enviarPorWhatsApp = async () => {
    const numeroCliente = cliente.whatsapp || '';
    
    if (!numeroCliente) {
      toast.error('El cliente no tiene número de WhatsApp registrado.');
      return;
    }

    setEnviando(true);

    try {
      if (comprobantePNGRef.current) {
        // Generar la imagen como Blob en alta resolución
        const blob = await toBlob(comprobantePNGRef.current, {
          cacheBust: true,
          pixelRatio: 3, // Alta calidad
          backgroundColor: '#0F1115',
          style: { margin: '0' }
        });

        if (!blob) throw new Error('No se pudo generar la imagen');

        // Intentar copiar al portapapeles
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          toast.success('¡Factura copiada! Abre WhatsApp y presiona Pegar (Ctrl+V).', { duration: 5000 });
        } catch (clipErr) {
          console.error('Error copiando al portapapeles:', clipErr);
          toast.error('No se pudo copiar automáticamente. Puedes intentar enviarlo manualmente.');
        }

        // Formatear número y abrir WhatsApp con el mensaje pre-cargado
        const numeroFormato = numeroCliente.replace(/\D/g, '');
        const numeroColombia = numeroFormato.startsWith('57') ? numeroFormato : `57${numeroFormato}`;
        
        const mensaje = `Hola ${cliente.nombre || ''} 

Adjuntamos el comprobante de tu servicio realizado en Vanessa Spa.

Muchas gracias por confiar en nosotros.
Será un gusto atenderte nuevamente.

Vanessa Spa
Centro de Estética Premium`;
        
        const urlWhatsApp = `https://wa.me/${numeroColombia}?text=${encodeURIComponent(mensaje)}`;
        
        // Pequeño retraso para que el usuario lea el Toast antes de irse de la pestaña
        setTimeout(() => {
          window.open(urlWhatsApp, '_blank');
        }, 1000);
      }
    } catch (err) {
      console.error('Error al generar el comprobante:', err);
      toast.error('Ocurrió un error al procesar el comprobante.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo="Comprobante Electrónico" maxWidth="max-w-2xl">
      <div className="flex flex-col gap-4">
        
        <p className="text-sm text-[var(--color-texto-secundario)] px-1">
          Comprobante optimizado. Haz clic en enviar para copiar la imagen y abrir el chat del cliente.
        </p>

        {/* Vista previa en modal (Comprobante interactivo) */}
        <div className="overflow-auto max-h-[60vh] pb-4 custom-scrollbar">
          <ComprobanteProfesional
            pago={pago}
            cliente={cliente}
            servicios={servicios}
            metodos={metodos}
            estadoPago={estadoPago}
          />
        </div>

        {/* Comprobante oculto para captura PNG (Debe estar renderizado, no display:none) */}
        <div 
          style={{ position: 'fixed', left: '-9999px', top: '0', pointerEvents: 'none', zIndex: -100 }}
        >
          <div ref={comprobantePNGRef}>
            <ComprobanteProfesionalPNG
              pago={pago}
              cliente={cliente}
              servicios={servicios}
              metodos={metodos}
              estadoPago={estadoPago}
            />
          </div>
        </div>

        {/* Botones de acción */}
        <div className="mt-2 flex gap-3">
          <button
            onClick={alCerrar}
            className="flex-1 rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-4 py-3 text-sm font-semibold text-[var(--color-texto-principal)] transition-colors hover:bg-[var(--color-fondo-secundario)]"
          >
            Cerrar
          </button>
          <button
            onClick={enviarPorWhatsApp}
            disabled={enviando || !cliente.whatsapp}
            className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white transition-all hover:bg-[#20BA5C] hover:shadow-lg hover:shadow-[#25D366]/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {enviando ? (
              <>
                <Loader className="h-5 w-5 animate-spin" />
                Procesando comprobante...
              </>
            ) : (
              <>
                <Send className="h-5 w-5" />
                 Enviar comprobante
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ModalVistaRecibo;
