import { formatearMoneda, formatearFecha, numerarRecibo, etiquetaMetodoPago } from '../utilidades/generadorRecibo';
import { DATOS_EMPRESA } from '../utilidades/datosEmpresa';
import logoVanessa from '@/activos/logo/logo.jpeg';

export const ComprobanteProfesionalPNG = ({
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

  const visitaNumero = pago.visita_numero || 1;
  const ciclo = visitaNumero % 10 === 0 ? 10 : visitaNumero % 10;
  const esBeneficioAplicado = visitaNumero % 10 === 0 && esFidelidad;
  const pctProgreso = Math.round((ciclo / 10) * 100);
  const mensajeLealtad = esBeneficioAplicado
    ? '✨ Descuento de fidelidad aplicado. Tu nuevo ciclo ha comenzado.'
    : ciclo === 9
      ? '🎉 ¡Solo falta 1 visita para tu 50% de descuento!'
      : `🎁 Te faltan ${10 - ciclo} visitas para obtener un 50% de descuento.`;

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

  const getBadgeEstado = (estado) => {
    const normalize = estado.toLowerCase();
    if (normalize.includes('pagado')) {
      return { bg: 'rgba(16, 185, 129, 0.1)', text: '#10B981', border: 'rgba(16, 185, 129, 0.2)' };
    }
    if (normalize.includes('anulado') || normalize.includes('cancelado')) {
      return { bg: 'rgba(239, 68, 68, 0.1)', text: '#EF4444', border: 'rgba(239, 68, 68, 0.2)' };
    }
    return { bg: 'rgba(245, 158, 11, 0.1)', text: '#F59E0B', border: 'rgba(245, 158, 11, 0.2)' };
  };

  const badge = getBadgeEstado(estadoPago);

  return (
    <div
      style={{
        width: '800px',
        backgroundColor: '#0F1115', // slate-900 equivalent
        color: '#F8F8F8',
        fontFamily: 'Inter, system-ui, sans-serif',
        borderRadius: '16px',
        border: '1px solid #1E293B',
        overflow: 'hidden',
        margin: '0',
        padding: '0',
        boxSizing: 'border-box'
      }}
    >
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px 32px', backgroundColor: '#1E293B', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <img src={logoVanessa} alt="Vanessa Spa" style={{ height: '48px', width: '48px', borderRadius: '12px', objectFit: 'cover' }} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#D89A9A', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{DATOS_EMPRESA.nombre}</span>
            <span style={{ fontSize: '13px', color: '#94A3B8', letterSpacing: '0.5px' }}>{DATOS_EMPRESA.subtitulo}</span>
          </div>
        </div>
        <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '12px', fontWeight: '600', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Factura No.</span>
          <span style={{ fontSize: '20px', fontWeight: 'bold', color: '#F8F8F8', marginTop: '2px' }}>{numerarRecibo(pago.id)}</span>
        </div>
      </div>

      <div style={{ padding: '32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* INFO EMISIÓN Y ESTADO */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#141821', padding: '16px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
          <div style={{ display: 'flex', gap: '32px' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Fecha</span>
              <span style={{ fontSize: '16px', fontWeight: '500', color: '#F8F8F8', marginTop: '4px' }}>{formatearFecha(pago.creado_en)}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Hora</span>
              <span style={{ fontSize: '16px', fontWeight: '500', color: '#F8F8F8', marginTop: '4px' }}>
                {new Date(pago.creado_en).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          </div>
          <div style={{ backgroundColor: badge.bg, border: `1px solid ${badge.border}`, padding: '6px 12px', borderRadius: '24px' }}>
            <span style={{ color: badge.text, fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>{estadoPago}</span>
          </div>
        </div>

        {/* CLIENTE */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Facturado a</span>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '12px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize: '16px', fontWeight: '600', color: '#F8F8F8' }}>
              {`${cliente.nombre || ''} ${cliente.apellidos || ''}`.trim() || 'Consumidor Final'}
            </span>
            <span style={{ fontSize: '16px', color: '#94A3B8', fontWeight: '500' }}>
              {cliente.documento ? `CC ${cliente.documento}` : (cliente.whatsapp || cliente.telefono || '')}
            </span>
          </div>
        </div>

        {/* TABLA DE SERVICIOS */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px 120px', gap: '16px', paddingBottom: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Descripción</span>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'center' }}>Cant</span>
            <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'right' }}>Total</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', padding: '12px 0', gap: '12px' }}>
            {servicios.length > 0 ? (
              servicios.map((item, idx) => (
                <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1fr 80px 120px', gap: '16px', alignItems: 'center' }}>
                  <span style={{ fontSize: '16px', color: '#F8F8F8', fontWeight: '500' }}>{item.servicios?.nombre || 'Servicio General'}</span>
                  <span style={{ fontSize: '16px', color: '#94A3B8', textAlign: 'center' }}>1</span>
                  <span style={{ fontSize: '16px', color: '#F8F8F8', fontWeight: '600', textAlign: 'right' }}>{formatearMoneda(item.precio_cobrado ?? item.precio ?? 0)}</span>
                </div>
              ))
            ) : (
              <span style={{ fontSize: '14px', color: '#94A3B8', fontStyle: 'italic' }}>Sin servicios desglosados</span>
            )}
          </div>
        </div>

        {/* TOTALES */}
        <div style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', borderRadius: '12px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)' }}>
          {descuentos > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 24px', backgroundColor: 'rgba(16,185,129,0.08)', borderBottom: '1px solid rgba(16,185,129,0.2)' }}>
              <span style={{ fontSize: '14px', color: '#10B981', fontWeight: '600' }}>🎁 Descuento Fidelidad (50%)</span>
              <span style={{ fontSize: '14px', color: '#10B981', fontWeight: 'bold' }}>-{formatearMoneda(descuentos)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '24px', backgroundColor: '#1E293B' }}>
            <span style={{ fontSize: '18px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Total Pagado</span>
            <span style={{ fontSize: '36px', fontWeight: 'bold', color: '#D89A9A' }}>{formatearMoneda(total)}</span>
          </div>
        </div>

        {/* MÉTODOS DE PAGO */}
        {metodosDesglosados.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
            <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1px' }}>Pagos Recibidos</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {metodosDesglosados.map((m, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#141821', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px' }}>
                  <span style={{ fontSize: '13px', color: '#94A3B8' }}>{m.metodo}</span>
                  <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#F8F8F8' }}>{formatearMoneda(m.monto)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {/* PROGRAMA DE FIDELIDAD */}
        {visitaNumero > 0 && (
          <div style={{ marginTop: '8px', borderRadius: '12px', border: '1px solid rgba(216,154,154,0.25)', backgroundColor: 'rgba(216,154,154,0.07)', padding: '16px' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '11px', fontWeight: 'bold', color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '1.5px' }}>Programa de Fidelidad Vanessa Spa</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
              <span style={{ fontSize: '13px', fontWeight: '600', color: '#94A3B8' }}>{esBeneficioAplicado ? '✨' : '⭐'} {ciclo} / 10 visitas</span>
              <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#D89A9A' }}>{pctProgreso}%</span>
            </div>
            {/* Barra de progreso */}
            <div style={{ height: '8px', width: '100%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '99px', overflow: 'hidden', marginBottom: '10px' }}>
              <div style={{ height: '100%', width: `${pctProgreso}%`, backgroundColor: '#D89A9A', borderRadius: '99px' }} />
            </div>
            <p style={{ margin: 0, fontSize: '12px', color: '#94A3B8', lineHeight: '1.5' }}>{mensajeLealtad}</p>
          </div>
        )}
      </div>

      {/* FOOTER */}
      <div style={{ padding: '24px', backgroundColor: '#1E293B', borderTop: '1px solid rgba(255,255,255,0.1)', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <span style={{ fontSize: '14px', color: '#F8F8F8', fontWeight: '500' }}>Gracias por elegir Vanessa Spa. Tu bienestar es nuestra prioridad.</span>
        <span style={{ fontSize: '12px', color: '#94A3B8' }}>Agenda tu próxima cita y continúa acumulando visitas para obtener más beneficios exclusivos.</span>
      </div>

    </div>
  );
};

export default ComprobanteProfesionalPNG;
