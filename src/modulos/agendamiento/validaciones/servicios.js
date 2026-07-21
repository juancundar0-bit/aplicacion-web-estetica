/**
 * Validaciones para el formulario de servicios.
 */

export const validarNombreServicio = (nombre) => {
  if (!nombre || nombre.trim().length === 0) {
    return 'El nombre del servicio es obligatorio.';
  }
  if (nombre.trim().length < 3) {
    return 'El nombre debe tener al menos 3 caracteres.';
  }
  if (nombre.trim().length > 100) {
    return 'El nombre no puede exceder los 100 caracteres.';
  }
  return null;
};

export const validarDuracion = (duracion) => {
  if (duracion === '' || duracion === null || duracion === undefined) {
    return 'La duración es obligatoria.';
  }
  const valor = parseInt(duracion, 10);
  if (isNaN(valor) || valor <= 0) {
    return 'La duración debe ser un número positivo.';
  }
  if (valor > 480) {
    return 'La duración no puede superar 480 minutos (8 horas).';
  }
  return null;
};

export const validarPrecio = (precio) => {
  if (precio === '' || precio === null || precio === undefined) {
    return 'El precio base es obligatorio.';
  }
  const valor = parseFloat(precio);
  if (isNaN(valor) || valor < 0) {
    return 'El precio debe ser un número mayor o igual a 0.';
  }
  return null;
};

export const validarFormularioServicio = (datos) => {
  const errores = {};

  const errorNombre = validarNombreServicio(datos.nombre);
  if (errorNombre) errores.nombre = errorNombre;

  const errorDuracion = validarDuracion(datos.duracion_minutos);
  if (errorDuracion) errores.duracion_minutos = errorDuracion;

  const errorPrecio = validarPrecio(datos.precio_base);
  if (errorPrecio) errores.precio_base = errorPrecio;

  return errores;
};
