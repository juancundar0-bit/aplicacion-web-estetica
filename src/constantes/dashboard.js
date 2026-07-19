/**
 * Constantes del módulo Dashboard.
 * Todos los textos y etiquetas del Dashboard se centralizan aquí.
 */

export const dashboard = {
  titulo: 'Panel de Administración',
  subtitulo: 'Bienvenido nuevamente',

  metricas: {
    clientesRegistrados: 'Clientes registrados',
    citasHoy: 'Citas de hoy',
    ingresosDelDia: 'Ingresos del día',
    dineroEnCaja: 'Dinero en caja',
  },

  agenda: {
    titulo: 'Agenda del día',
    subtitulo: 'Próximas citas programadas',
    columnas: {
      hora: 'Hora',
      cliente: 'Cliente',
      servicio: 'Servicio',
      estado: 'Estado',
    },
    estados: {
      confirmada: 'Confirmada',
      pendiente: 'Pendiente',
      enProceso: 'En proceso',
      completada: 'Completada',
      cancelada: 'Cancelada',
    },
    sinCitas: 'No hay citas programadas para hoy.',
  },

  actividad: {
    titulo: 'Actividad reciente',
    subtitulo: 'Últimos movimientos',
    tipos: {
      ingresoCaja: 'Ingreso de caja',
      egresoCaja: 'Egreso de caja',
      nuevoCliente: 'Nuevo cliente',
    },
    sinActividad: 'No hay actividad reciente.',
  },

  grafico: {
    titulo: 'Ingresos últimos 7 días',
    etiquetaEje: 'Ingresos ($)',
    etiquetaDia: 'Día',
  },

  acciones: {
    titulo: 'Acciones rápidas',
    nuevoCliente: 'Nuevo cliente',
    nuevaCita: 'Nueva cita',
    registrarIngreso: 'Registrar ingreso',
    configuracion: 'Configuración',
  },

  moneda: {
    simbolo: '$',
    formato: 'es-CO',
  },
};
