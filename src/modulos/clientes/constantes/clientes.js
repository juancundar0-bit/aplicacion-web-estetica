export const clientes = {
  titulo: 'Gestión de Clientes',
  subtitulo: 'Administra la información de tus clientes',
  
  formulario: {
    tituloCrear: 'Nuevo Cliente',
    tituloEditar: 'Editar Cliente',
    campos: {
      nombre: 'Nombre (Requerido)',
      apellidos: 'Apellidos (Opcional)',
      whatsapp: 'WhatsApp (Requerido)',
      telefono_secundario: 'Teléfono Secundario (Opcional)',
      sexo: 'Sexo (Opcional)',
      fecha_nacimiento: 'Fecha de Nacimiento (Opcional)',
      direccion: 'Dirección (Opcional)',
      notas: 'Notas (Opcional)',
    },
    placeholders: {
      nombre: 'Ej: María',
      apellidos: 'Ej: López',
      whatsapp: 'Ej: 573001234567',
      telefono_secundario: 'Ej: 573111234567',
      direccion: 'Ej: Calle 123 #45-67, Ciudad',
      notas: 'Información adicional importante sobre el cliente...',
    },
    opcionesSexo: [
      { valor: 'M', etiqueta: 'Masculino' },
      { valor: 'F', etiqueta: 'Femenino' },
      { valor: 'Otro', etiqueta: 'Otro' }
    ],
    botones: {
      guardar: 'Guardar Cliente',
      cancelar: 'Cancelar',
      guardando: 'Guardando...',
    },
    mensajesValidacion: {
      whatsappDuplicado: 'Advertencia: Ya existe un cliente registrado con este número de WhatsApp.',
    }
  },

  tabla: {
    columnas: {
      nombre: 'Nombre',
      whatsapp: 'WhatsApp',
      ultimaVisita: 'Última Visita',
      estado: 'Estado',
      acciones: 'Acciones',
    },
    sinResultados: 'No se encontraron clientes.',
    estados: {
      activo: 'Activo',
      inactivo: 'Inactivo',
    }
  },

  acciones: {
    nuevo: 'Nuevo Cliente',
    exportar: 'Exportar a Excel',
    importar: 'Importar desde Excel',
    estadisticas: 'Estadísticas',
    buscar: 'Buscar por nombre o WhatsApp...',
    
    // Acciones de fila
    ver: 'Ver detalle',
    editar: 'Editar',
    desactivar: 'Desactivar',
    llamar: 'Llamar',
    abrirWhatsApp: 'Abrir WhatsApp',
    copiarWhatsApp: 'Copiar número',
  },

  detalle: {
    pestanas: {
      informacion: 'Información',
      servicios: 'Servicios',
      pagos: 'Pagos',
      facturas: 'Facturas',
      agenda: 'Agenda',
    },
    infoAdicional: 'Información Adicional',
    fechaRegistro: 'Cliente desde',
  },

  mensajes: {
    creadoExito: 'Cliente registrado correctamente.',
    actualizadoExito: 'Cliente actualizado correctamente.',
    eliminadoExito: 'Cliente desactivado correctamente.',
    errorCarga: 'Ocurrió un error al cargar la información.',
    errorGuardar: 'Error al intentar guardar el cliente.',
  },

  modalEliminar: {
    titulo: 'Desactivar Cliente',
    mensaje: '¿Estás seguro de que deseas desactivar a este cliente?',
    advertencia: 'El cliente será desactivado y ya no aparecerá en las listas principales, pero su historial de servicios y pagos permanecerá intacto. Podrá reactivarse posteriormente.',
    botones: {
      cancelar: 'Cancelar',
      confirmar: 'Sí, Desactivar',
      confirmando: 'Desactivando...'
    }
  }
};
