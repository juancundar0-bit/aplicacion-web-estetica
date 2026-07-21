import { clientes } from '../constantes/clientes';

export const validarNombre = (nombre) => {
  if (!nombre || nombre.trim().length === 0) {
    return 'El nombre es obligatorio.';
  }
  if (nombre.trim().length < 2) {
    return 'El nombre debe tener al menos 2 caracteres.';
  }
  if (nombre.length > 100) {
    return 'El nombre no puede exceder los 100 caracteres.';
  }
  return null;
};

export const validarWhatsapp = (whatsapp) => {
  if (!whatsapp || whatsapp.trim().length === 0) {
    return 'El WhatsApp es obligatorio.';
  }
  // Permitir solo números con o sin + al inicio, espacios, o guiones
  const soloDigitos = whatsapp.replace(/[\s\-\+]/g, '');
  if (!/^\d{7,15}$/.test(soloDigitos)) {
    return 'Formato inválido. Debe contener entre 7 y 15 dígitos (Ej: 3001234567).';
  }
  return null;
};

export const validarFechaNacimiento = (fecha) => {
  if (!fecha) return null; // Es opcional
  const hoy = new Date();
  const fechaNac = new Date(fecha);
  if (fechaNac > hoy) {
    return 'La fecha de nacimiento no puede ser en el futuro.';
  }
  return null;
};

export const validarFormularioCliente = (datos) => {
  const errores = {};
  
  const errorNombre = validarNombre(datos.nombre);
  if (errorNombre) errores.nombre = errorNombre;

  const errorWhatsapp = validarWhatsapp(datos.whatsapp);
  if (errorWhatsapp) errores.whatsapp = errorWhatsapp;

  const errorFecha = validarFechaNacimiento(datos.fecha_nacimiento);
  if (errorFecha) errores.fecha_nacimiento = errorFecha;

  return errores;
};
