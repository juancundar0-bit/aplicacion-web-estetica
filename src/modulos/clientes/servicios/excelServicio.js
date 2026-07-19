import * as XLSX from 'xlsx';
import { clientesServicio } from './clientesServicio';

class ExcelServicio {
  async exportarClientes(filtrosActuales) {
    try {
      // Obtenemos los datos con los filtros actuales, pero sin paginación
      const clientesData = await clientesServicio.obtenerTodosLosClientes({
        busqueda: filtrosActuales?.busqueda || '',
        activo: filtrosActuales?.activo
      });

      if (clientesData.length === 0) {
        throw new Error('No hay datos para exportar con los filtros actuales.');
      }

      // Mapeamos los datos para que el Excel sea legible y amigable
      const datosExcel = clientesData.map((c) => ({
        'Nombre': c.nombre,
        'Apellidos': c.apellidos || '',
        'WhatsApp': c.whatsapp,
        'Teléfono Secundario': c.telefono_secundario || '',
        'Sexo': c.sexo || '',
        'Fecha de Nacimiento': c.fecha_nacimiento ? new Date(c.fecha_nacimiento).toLocaleDateString('es-CO') : '',
        'Dirección': c.direccion || '',
        'Notas': c.notas || '',
        'Última Visita': c.fecha_ultimo_servicio ? new Date(c.fecha_ultimo_servicio).toLocaleDateString('es-CO') : 'Sin visitas',
        'Estado': c.activo ? 'Activo' : 'Inactivo',
        'Fecha de Registro': new Date(c.creado_en).toLocaleDateString('es-CO')
      }));

      // Creamos la hoja de cálculo
      const worksheet = XLSX.utils.json_to_sheet(datosExcel);
      
      // Autoajustamos el ancho de las columnas
      const colWidths = Object.keys(datosExcel[0]).map(k => ({ wch: Math.max(k.length + 5, 15) }));
      worksheet['!cols'] = colWidths;

      // Creamos el libro y añadimos la hoja
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Clientes');

      // Generamos el archivo
      const nombreArchivo = `Clientes_VanessaSpa_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, nombreArchivo);

      return true;
    } catch (error) {
      console.error('Error al exportar clientes a Excel:', error);
      throw error; // El componente que llame al servicio debería mostrar un Toast
    }
  }

  async importarClientes(archivo) {
    console.log('Importar desde Excel: Funcionalidad próximamente', archivo);
    return true;
  }
}

export const excelServicio = new ExcelServicio();
