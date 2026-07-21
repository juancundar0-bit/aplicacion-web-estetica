import { CheckCircle2, AlertCircle, Clock } from '@/tema/vanessa/iconos';
import { formatearMoneda, formatearFecha, numerarRecibo, etiquetaMetodoPago } from '../utilidades/generadorRecibo';
import { DATOS_EMPRESA } from '../utilidades/datosEmpresa';
import logoVanessa from '@/activos/logo/logo.jpeg';

export const ComprobanteProfesional = ({
  pago = null,
  cliente = {},
  servicios = [],
  metodos = [],
  estadoPago = 'Por confirmar',
}) => {
  if (!pago) return null;

  const subtotal = (pago.monto_total || 0) + (pago.monto_descuento || 0);
  const descuentos = pago.monto_descuento || 0;
  const total = pago.monto_total || 0;
  const esFidelidad = pago.tipo_descuento === 'fidelidad';

  // Calcular progreso en el ciclo de lealtad
  const visitaNumero = pago.visita_numero || 1;
  const ciclo = visitaNumero % 10 === 0 ? 10 : visitaNumero % 10;
  const esBeneficioAplicado = visitaNumero % 10 === 0 && esFidelidad;
  const pctProgreso = Math.round((ciclo / 10) * 100);

  // Agrupar métodos de pago
  const transacciones = pago.transacciones_caja || [];
  const metodosDesglosados = transacciones.reduce((acc, t) => {
    const metodo = etiquetaMetodoPago(t.metodo);
    const existente = acc.find(m => m.metodo === metodo);
    if (existente) {
      existente.monto += t.monto || 0;
    } else {
      acc.push({ metodo, monto: t.monto || 0 });
    }
    return acc;
  }, []);

  // Determinar colores y estilos del badge según estado
  const getBadgeEstado = (estado) => {
    const normalize = estado.toLowerCase();
    if (normalize.includes('pagado')) {
      return { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/20', icon: CheckCircle2 };
    }
    if (normalize.includes('anulado') || normalize.includes('cancelado')) {
      return { bg: 'bg-red-500/10', text: 'text-red-500', border: 'border-red-500/20', icon: AlertCircle };
    }
    // Pendiente o Parcial
    return { bg: 'bg-amber-500/10', text: 'text-amber-500', border: 'border-amber-500/20', icon: Clock };
  };

  const badge = getBadgeEstado(estadoPago);
  const IconoEstado = badge.icon;

  return (
    <div className="bg-[var(--color-fondo-principal)] text-[var(--color-texto-principal)] rounded-2xl border border-[var(--color-bordes)] shadow-sm max-w-[500px] mx-auto font-sans overflow-hidden">
      
      {/* HEADER: COMPACTO Y ELEGANTE */}
      <div className="px-5 py-4 flex items-center justify-between border-b border-[var(--color-bordes)]/60 bg-[var(--color-tarjetas)]">
        <div className="flex items-center gap-3">
          <img src={logoVanessa} alt="Vanessa Spa" className="h-8 w-8 rounded-lg object-cover shadow-sm" />
          <div className="flex flex-col">
            <span className="font-bold text-sm tracking-wide text-[var(--color-principal)] uppercase">{DATOS_EMPRESA.nombre}</span>
            <span className="text-[10px] text-[var(--color-texto-secundario)] tracking-wide">{DATOS_EMPRESA.subtitulo}</span>
          </div>
        </div>
        <div className="text-right flex flex-col items-end">
          <span className="text-[10px] font-semibold text-[var(--color-texto-secundario)] uppercase tracking-wider">Factura No.</span>
          <span className="text-sm font-bold text-[var(--color-texto-principal)]">{numerarRecibo(pago.id)}</span>
        </div>
      </div>

      <div className="p-5 flex flex-col gap-4">
        
        {/* INFO EMISIÓN Y ESTADO */}
        <div className="flex items-center justify-between bg-[var(--color-fondo-secundario)] p-2.5 rounded-xl border border-[var(--color-bordes)]/50">
          <div className="flex gap-4 text-xs">
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider">Fecha</span>
              <span className="font-medium text-[var(--color-texto-principal)]">{formatearFecha(pago.creado_en)}</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider">Hora</span>
              <span className="font-medium text-[var(--color-texto-principal)]">
                {new Date(pago.creado_en).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${badge.border} ${badge.bg}`}>
            <IconoEstado className={`w-3 h-3 ${badge.text}`} />
            <span className={`text-[10px] font-bold uppercase tracking-wide ${badge.text}`}>{estadoPago}</span>
          </div>
        </div>

        {/* CLIENTE (Compacto, una línea) */}
        <div className="flex flex-col gap-1">
          <span className="text-[10px] font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider">Facturado a</span>
          <div className="flex justify-between items-center text-xs pb-1 border-b border-[var(--color-bordes)]/40">
            <span className="font-semibold text-[var(--color-texto-principal)]">
              {`${cliente.nombre || ''} ${cliente.apellidos || ''}`.trim() || 'Consumidor Final'}
            </span>
            <span className="text-[var(--color-texto-secundario)] font-medium">
              {cliente.documento ? `CC ${cliente.documento}` : (cliente.whatsapp || cliente.telefono || '')}
            </span>
          </div>
        </div>

        {/* TABLA DE SERVICIOS PROFESIONAL */}
        <div className="flex flex-col">
          {/* Header Tabla */}
          <div className="grid grid-cols-[1fr_auto_auto] gap-3 text-[10px] font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider pb-1.5 border-b border-[var(--color-bordes)]/60">
            <span>Descripción</span>
            <span className="text-center w-8">Cant</span>
            <span className="text-right w-16">Total</span>
          </div>
          {/* Filas */}
          <div className="flex flex-col py-1.5 gap-1.5">
            {servicios.length > 0 ? (
              servicios.map((item, idx) => (
                <div key={idx} className="grid grid-cols-[1fr_auto_auto] gap-3 text-xs items-center">
                  <span className="text-[var(--color-texto-principal)] font-medium truncate">{item.servicios?.nombre || 'Servicio General'}</span>
                  <span className="text-[var(--color-texto-secundario)] text-center w-8">1</span>
                  <span className="text-[var(--color-texto-principal)] font-semibold text-right w-16">{formatearMoneda(item.precio_cobrado ?? item.precio ?? 0)}</span>
                </div>
              ))
            ) : (
              <span className="text-xs text-[var(--color-texto-secundario)] italic py-1">Sin servicios desglosados</span>
            )}
          </div>
        </div>

        {/* TOTALES (PROTAGONISMO VISUAL) */}
        <div className="mt-2 flex flex-col rounded-xl overflow-hidden border border-[var(--color-bordes)]">
          {descuentos > 0 && (
            <div className="flex justify-between items-center px-4 py-2 bg-emerald-500/5 border-b border-emerald-500/20 text-xs">
              <span className="font-medium text-emerald-600 dark:text-emerald-400">🎁 Descuento Fidelidad (50%)</span>
              <span className="font-semibold text-emerald-600 dark:text-emerald-400">-{formatearMoneda(descuentos)}</span>
            </div>
          )}
          <div className="flex justify-between items-center px-4 py-4 bg-[var(--color-tarjetas)]">
            <span className="text-sm font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider">Total Pagado</span>
            <span className="text-2xl font-bold text-[var(--color-principal)]">{formatearMoneda(total)}</span>
          </div>
        </div>

        {/* MÉTODOS DE PAGO */}
        {metodosDesglosados.length > 0 && (
          <div className="flex flex-col gap-1.5 mt-1">
            <span className="text-[9px] font-bold text-[var(--color-texto-secundario)] uppercase tracking-wider">Pagos Recibidos</span>
            <div className="flex flex-wrap gap-2">
              {metodosDesglosados.map((m, idx) => (
                <div key={idx} className="flex items-center gap-1.5 bg-[var(--color-fondo-secundario)] border border-[var(--color-bordes)]/60 rounded-md px-2 py-1">
                  <span className="text-[10px] text-[var(--color-texto-secundario)]">{m.metodo}</span>
                  <span className="text-[10px] font-bold text-[var(--color-texto-principal)]">{formatearMoneda(m.monto)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PROGRAMA DE FIDELIDAD */}
        {visitaNumero > 0 && (
          <div className="mt-1 rounded-xl border border-[var(--color-principal)]/20 bg-[var(--color-principal)]/5 p-3">
            <p className="mb-2 text-[9px] font-bold uppercase tracking-widest text-[var(--color-texto-secundario)]">Programa de Fidelidad Vanessa Spa</p>
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[10px] font-semibold text-[var(--color-texto-secundario)]">
                {esBeneficioAplicado ? '✨ 10 / 10' : `⭐ ${ciclo} / 10`}
              </span>
              <span className="text-[10px] font-bold text-[var(--color-principal)]">{pctProgreso}%</span>
            </div>
            {/* Barra de progreso */}
            <div className="mb-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-bordes)]">
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${pctProgreso}%`, backgroundColor: 'var(--color-principal)' }}
              />
            </div>
            <p className="text-[10px] leading-snug text-[var(--color-texto-secundario)]">
              {esBeneficioAplicado
                ? '✨ Descuento de fidelidad aplicado. Gracias por seguir confiando en Vanessa Spa. Tu nuevo ciclo ha comenzado.'
                : ciclo === 9
                  ? '🎉 ¡Solo falta 1 visita para recibir tu 50% de descuento!'
                  : `🎁 Te faltan ${10 - ciclo} visitas para obtener un 50% de descuento.`
              }
            </p>
          </div>
        )}

      </div>

      {/* FOOTER */}
      <div className="px-5 py-3 bg-[var(--color-tarjetas)] border-t border-[var(--color-bordes)]/60 text-center flex flex-col gap-1">
        <span className="text-[10px] text-[var(--color-texto-principal)] font-medium">Gracias por elegir Vanessa Spa. Tu bienestar es nuestra prioridad.</span>
        <span className="text-[9px] text-[var(--color-texto-secundario)]">Agenda tu próxima cita y continúa acumulando visitas para obtener más beneficios exclusivos.</span>
      </div>

    </div>
  );
};

export default ComprobanteProfesional;
