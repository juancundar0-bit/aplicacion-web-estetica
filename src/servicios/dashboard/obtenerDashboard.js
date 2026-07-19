/**
 * Servicio del Dashboard.
 * Devuelve datos simulados (Mock Data).
 * Cuando se implemente Supabase, solo se cambiará la fuente de datos aquí.
 * Los componentes NO se modificarán.
 */

const datosMock = {
  metricas: {
    clientesRegistrados: 128,
    citasHoy: 7,
    ingresosDelDia: 485000,
    dineroEnCaja: 1250000,
  },

  agendaHoy: [
    {
      id: 1,
      hora: '09:00',
      cliente: 'María López',
      servicio: 'Limpieza facial profunda',
      estado: 'confirmada',
    },
    {
      id: 2,
      hora: '10:30',
      cliente: 'Andrea Gómez',
      servicio: 'Manicure semipermanente',
      estado: 'confirmada',
    },
    {
      id: 3,
      hora: '11:00',
      cliente: 'Laura Martínez',
      servicio: 'Depilación láser',
      estado: 'pendiente',
    },
    {
      id: 4,
      hora: '14:00',
      cliente: 'Camila Rodríguez',
      servicio: 'Masaje relajante',
      estado: 'pendiente',
    },
    {
      id: 5,
      hora: '15:30',
      cliente: 'Valentina Torres',
      servicio: 'Tratamiento capilar',
      estado: 'enProceso',
    },
  ],

  actividadReciente: [
    {
      id: 1,
      tipo: 'ingresoCaja',
      descripcion: 'Pago de María López — Limpieza facial',
      monto: 120000,
      fecha: '2026-07-19T08:45:00',
    },
    {
      id: 2,
      tipo: 'nuevoCliente',
      descripcion: 'Valentina Torres se registró como nueva clienta',
      monto: null,
      fecha: '2026-07-19T08:30:00',
    },
    {
      id: 3,
      tipo: 'ingresoCaja',
      descripcion: 'Pago de Andrea Gómez — Manicure',
      monto: 85000,
      fecha: '2026-07-19T07:50:00',
    },
    {
      id: 4,
      tipo: 'egresoCaja',
      descripcion: 'Compra de insumos — Proveedor BellaPiel',
      monto: -45000,
      fecha: '2026-07-18T17:20:00',
    },
    {
      id: 5,
      tipo: 'nuevoCliente',
      descripcion: 'Camila Rodríguez se registró como nueva clienta',
      monto: null,
      fecha: '2026-07-18T15:10:00',
    },
  ],

  ingresosUltimos7Dias: [
    { dia: 'Lun', ingresos: 320000 },
    { dia: 'Mar', ingresos: 410000 },
    { dia: 'Mié', ingresos: 285000 },
    { dia: 'Jue', ingresos: 520000 },
    { dia: 'Vie', ingresos: 390000 },
    { dia: 'Sáb', ingresos: 680000 },
    { dia: 'Dom', ingresos: 485000 },
  ],
};

/**
 * Obtener todos los datos del Dashboard.
 * En el futuro esta función consultará Supabase.
 * @returns {Promise<object>} Datos del dashboard.
 */
export const obtenerDashboard = async () => {
  // Simular latencia de red
  await new Promise((resolve) => setTimeout(resolve, 400));
  return { ...datosMock };
};

/**
 * Obtener únicamente las métricas.
 * @returns {Promise<object>}
 */
export const obtenerMetricas = async () => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return { ...datosMock.metricas };
};

/**
 * Obtener la agenda del día.
 * @returns {Promise<Array>}
 */
export const obtenerAgendaHoy = async () => {
  await new Promise((resolve) => setTimeout(resolve, 300));
  return [...datosMock.agendaHoy];
};

/**
 * Obtener la actividad reciente.
 * @returns {Promise<Array>}
 */
export const obtenerActividadReciente = async () => {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return [...datosMock.actividadReciente];
};

/**
 * Obtener los ingresos de los últimos 7 días.
 * @returns {Promise<Array>}
 */
export const obtenerIngresosSemanales = async () => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return [...datosMock.ingresosUltimos7Dias];
};
