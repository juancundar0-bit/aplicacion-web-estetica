export const validarCita = (datos, serviciosSeleccionados) => {
  const errores = {};

  if (!datos.cliente_id) {
    errores.cliente_id = 'Debe seleccionar un cliente.';
  }

  if (!datos.fecha) {
    errores.fecha = 'La fecha es obligatoria.';
  }

  if (!datos.hora_inicio) {
    errores.hora_inicio = 'La hora de inicio es obligatoria.';
  }

  if (!datos.hora_fin) {
    errores.hora_fin = 'La hora de fin es obligatoria.';
  }

  if (datos.hora_inicio && datos.hora_fin) {
    if (datos.hora_fin <= datos.hora_inicio) {
      errores.hora_fin = 'La hora de fin debe ser posterior a la de inicio.';
    }
  }

  if (!serviciosSeleccionados || serviciosSeleccionados.length === 0) {
    errores.servicios = 'Debe agregar al menos un servicio a la cita.';
  }

  return errores;
};

// Función auxiliar para sumar minutos a una hora HH:MM
export const calcularHoraFin = (horaInicio, duracionMinutos) => {
  if (!horaInicio || isNaN(duracionMinutos)) return '';

  const [horas, minutos] = horaInicio.split(':').map(Number);
  const fecha = new Date();
  fecha.setHours(horas, minutos, 0, 0);
  
  fecha.setMinutes(fecha.getMinutes() + duracionMinutos);
  
  const h = String(fecha.getHours()).padStart(2, '0');
  const m = String(fecha.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
};
