export const serviciosConst = {
  titulo: 'Catálogo de Servicios',
  subtitulo: 'Administra los tratamientos y servicios del Spa',

  formulario: {
    tituloCrear: 'Nuevo Servicio',
    tituloEditar: 'Editar Servicio',
    campos: {
      nombre: 'Nombre del Servicio',
      descripcion: 'Descripción (Opcional)',
      duracion_minutos: 'Duración (minutos)',
      precio_base: 'Precio Base',
    },
    placeholders: {
      nombre: 'Ej: Limpieza Facial Profunda',
      descripcion: 'Describe brevemente el tratamiento...',
      duracion_minutos: 'Ej: 60',
      precio_base: 'Ej: 75000',
    },
    botones: {
      guardar: 'Guardar Servicio',
      cancelar: 'Cancelar',
      guardando: 'Guardando...',
    },
  },

  tabla: {
    columnas: {
      nombre: 'Servicio',
      duracion: 'Duración',
      precio: 'Precio Base',
      estado: 'Estado',
      acciones: 'Acciones',
    },
    sinResultados: 'No se encontraron servicios.',
    sinResultadosBusqueda: 'No hay servicios que coincidan con la búsqueda.',
  },

  acciones: {
    nuevo: 'Nuevo Servicio',
    buscar: 'Buscar servicio...',
    editar: 'Editar',
    activar: 'Activar',
    desactivar: 'Desactivar',
    filtroTodos: 'Todos',
    filtroActivos: 'Solo Activos',
    filtroInactivos: 'Solo Inactivos',
  },

  estados: {
    activo: 'Activo',
    inactivo: 'Inactivo',
  },

  mensajes: {
    creadoExito: 'Servicio registrado correctamente.',
    actualizadoExito: 'Servicio actualizado correctamente.',
    activadoExito: 'Servicio activado correctamente.',
    desactivadoExito: 'Servicio desactivado correctamente.',
    errorCarga: 'Ocurrió un error al cargar los servicios.',
    nombreDuplicado: 'Ya existe un servicio con ese nombre.',
  },
};
