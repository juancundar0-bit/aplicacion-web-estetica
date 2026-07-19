import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usarClientes } from '../ganchos/usarClientes';
import { clientes as constClientes } from '../constantes/clientes';
import { TablaClientes } from '../componentes/TablaClientes';
import { ModalEliminar } from '../componentes/ModalEliminar';
import { CampoBusqueda } from '@/componentes/ui/CampoBusqueda';
import { Paginacion } from '@/componentes/ui/Paginacion';
import { Boton } from '@/componentes/ui/Boton';
import { DropdownAcciones } from '@/componentes/ui/DropdownAcciones';
import { Select } from '@/componentes/ui/Select';
import { Plus, Download, Upload, BarChart2 } from '@/tema/vanessa/iconos';
import { excelServicio } from '../servicios/excelServicio';
import { toast } from 'react-hot-toast';

export const PaginaClientes = () => {
  const navigate = useNavigate();
  const { clientes, total, paginas, cargando, cargarClientes, desactivarCliente } = usarClientes({ cargandoInicial: true });

  const [filtros, setFiltros] = useState({
    busqueda: '',
    pagina: 1,
    limite: 25,
    activo: true
  });

  const [clienteAEliminar, setClienteAEliminar] = useState(null);
  const [desactivando, setDesactivando] = useState(false);
  const [exportando, setExportando] = useState(false);

  useEffect(() => {
    cargarClientes(filtros);
  }, [filtros, cargarClientes]);

  const manejarBusqueda = (termino) => {
    setFiltros(prev => ({ ...prev, busqueda: termino, pagina: 1 }));
  };
  
  const manejarFiltroEstado = (e) => {
    const valor = e.target.value;
    let activo = null;
    if (valor === 'activos') activo = true;
    if (valor === 'inactivos') activo = false;
    
    setFiltros(prev => ({ ...prev, activo, pagina: 1 }));
  };

  const manejarCambioPagina = (nuevaPagina) => {
    setFiltros(prev => ({ ...prev, pagina: nuevaPagina }));
  };

  const confirmarDesactivar = async () => {
    if (!clienteAEliminar) return;
    setDesactivando(true);
    try {
      await desactivarCliente(clienteAEliminar.id);
      setClienteAEliminar(null);
    } catch (err) {
      // Error manejado en el hook
    } finally {
      setDesactivando(false);
    }
  };
  
  const manejarExportar = async () => {
    setExportando(true);
    try {
      await excelServicio.exportarClientes(filtros);
      toast.success('Clientes exportados exitosamente a Excel.');
    } catch (err) {
      toast.error('No se pudo exportar a Excel. ' + (err.message || ''));
    } finally {
      setExportando(false);
    }
  };

  const acc = constClientes.acciones;
  const opcionesDropdown = [
    { etiqueta: exportando ? 'Exportando...' : acc.exportar, icono: <Download className="h-4 w-4" />, onClick: manejarExportar },
    { etiqueta: acc.importar, icono: <Upload className="h-4 w-4" />, onClick: () => excelServicio.importarClientes() },
    { etiqueta: acc.estadisticas, icono: <BarChart2 className="h-4 w-4" />, onClick: () => console.log('Estadísticas en desarrollo') }
  ];

  return (
    <div className="flex flex-col gap-6 animate-[fadeInPage_0.25s_ease-out]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-texto-principal)] md:text-3xl">
            {constClientes.titulo}
          </h1>
          <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
            {constClientes.subtitulo} ({total} clientes)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Boton
            variante="principal"
            icono={Plus}
            onClick={() => navigate('/clientes/nuevo')}
          >
            {acc.nuevo}
          </Boton>
          <DropdownAcciones acciones={opcionesDropdown} />
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]">
        <div className="border-b border-[var(--color-bordes)] p-4 sm:p-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex-1">
            <CampoBusqueda 
              placeholder={acc.buscar} 
              alBuscar={manejarBusqueda} 
            />
          </div>
          <div className="w-full sm:w-48">
            <Select 
              value={filtros.activo === true ? 'activos' : filtros.activo === false ? 'inactivos' : 'todos'}
              onChange={manejarFiltroEstado}
              opciones={[
                { valor: 'activos', etiqueta: 'Mostrar Activos' },
                { valor: 'inactivos', etiqueta: 'Mostrar Inactivos' },
                { valor: 'todos', etiqueta: 'Mostrar Todos' }
              ]}
            />
          </div>
        </div>

        <TablaClientes
          clientes={clientes}
          cargando={cargando}
          alVerDetalle={(id) => navigate(`/clientes/${id}`)}
          alEditar={(id) => navigate(`/clientes/${id}/editar`)}
          alDesactivar={(c) => setClienteAEliminar(c)}
        />

        <Paginacion
          paginaActual={filtros.pagina}
          totalPaginas={paginas}
          alCambiarPagina={manejarCambioPagina}
        />
      </div>

      <ModalEliminar
        abierto={!!clienteAEliminar}
        alCerrar={() => setClienteAEliminar(null)}
        alConfirmar={confirmarDesactivar}
        cargando={desactivando}
        clienteNombre={clienteAEliminar ? `${clienteAEliminar.nombre} ${clienteAEliminar.apellidos || ''}` : ''}
      />
    </div>
  );
};

export default PaginaClientes;
