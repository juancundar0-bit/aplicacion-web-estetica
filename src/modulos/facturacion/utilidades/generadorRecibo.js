const formatearMoneda = (valor) => {
  const numero = Number(valor ?? 0);

  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(numero);
};

const formatearFecha = (valor) => {
  if (!valor) return '—';

  const fecha = new Date(valor);
  if (Number.isNaN(fecha.getTime())) return '—';

  return fecha.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const numerarRecibo = (id) => {
  if (!id) return '#0000';
  const str = String(id);
  if (str.includes('-')) {
    // Es UUID
    const sufijo = str.replace(/-/g, '').slice(-5).toUpperCase();
    return `#${sufijo}`;
  }
  
  const numero = Number(id);
  if (!Number.isFinite(numero) || numero <= 0) return '—';
  return `#${numero.toString().padStart(4, '0')}`;
};

const etiquetaMetodoPago = (metodo) => {
  if (!metodo) return '—';

  const mapa = {
    efectivo: 'Efectivo',
    transferencia: 'Transferencia',
    tarjeta: 'Tarjeta',
    qr: 'QR',
    nequi: 'Nequi',
    daviplata: 'Daviplata',
    otros: 'Otro',
  };

  const clave = String(metodo).toLowerCase();
  return mapa[clave] || String(metodo).replace(/_/g, ' ');
};

export {
  formatearMoneda,
  formatearFecha,
  numerarRecibo,
  etiquetaMetodoPago,
};

export default {
  formatearMoneda,
  formatearFecha,
  numerarRecibo,
  etiquetaMetodoPago,
};
