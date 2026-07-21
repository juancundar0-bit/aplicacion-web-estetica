/**
 * Datos e información de Vanessa Spa
 * Utilizado en comprobantes y facturas electrónicas
 */

export const DATOS_EMPRESA = {
  nombre: 'Vanessa Spa',
  subtitulo: 'Centro de Estética Premium',
  nit: '901.234.567-8', // Placeholder - actualizar con valor real
  direccion: 'Calle 45 #12-34, Piso 5',
  ciudad: 'Bogotá, Colombia',
  telefono: '+57 (1) 555-1234',
  whatsapp: '+57 301 555 1234',
  email: 'contacto@vanessaspa.com',
  horarios: {
    lunes_viernes: '09:00 AM - 06:00 PM',
    sabado: '10:00 AM - 05:00 PM',
    domingo: 'Cerrado'
  },
  mensaje_agradecimiento: 'Gracias por confiar en Vanessa Spa. Esperamos atenderte nuevamente muy pronto.',
  comprobante_nota: 'Comprobante generado electrónicamente. No requiere firma.'
};

export default DATOS_EMPRESA;
