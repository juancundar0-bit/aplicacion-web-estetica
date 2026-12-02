import { useState, useEffect } from 'react';
import { Boton } from '@/componentes/ui/Boton';
import { Plus, Users, Search, Edit2, History, Power } from '@/tema/vanessa/iconos';
import { toast } from 'react-hot-toast';
import { trabajadoresServicio } from '../servicios/trabajadoresServicio';
import { ModalTrabajador } from '../componentes/ModalTrabajador';
import { ModalHistorialTrabajador } from '../componentes/ModalHistorialTrabajador';

export const PaginaTrabajadores = () => {
  const [trabajadores, setTrabajadores] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [modalTrabajador, setModalTrabajador] = useState(false);
  const [modalHistorial, setModalHistorial] = useState(false);
  const [trabajadorSeleccionado, setTrabajadorSeleccionado] = useState(null);

  const cargarTrabajadores = async () => {
    try {
      setCargando(true);
      const data = await trabajadoresServicio.obtenerTrabajadores();
      setTrabajadores(data || []);
    } catch (_error) {
      toast.error('Error al cargar la lista de trabajadores');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTrabajadores();
  }, []);

  const manejarGuardarTrabajador = async (datos) => {
    try {
      if (trabajadorSeleccionado) {
        await trabajadoresServicio.actualizarTrabajador(trabajadorSeleccionado.id, datos);
        toast.success('Trabajador actualizado correctamente');
      } else {
        await trabajadoresServicio.crearTrabajador(datos);
        toast.success('Trabajador creado correctamente');
      }
      setModalTrabajador(false);
      cargarTrabajadores();
    } catch (_error) {
      toast.error('Error al guardar el trabajador');
    }
  };

  const alternarEstado = async (id, estadoActual) => {
    const nuevoEstado = estadoActual === 'activo' ? 'inactivo' : 'activo';
    try {
      await trabajadoresServicio.cambiarEstadoTrabajador(id, nuevoEstado);
      toast.success(`Trabajador ${nuevoEstado === 'activo' ? 'activado' : 'desactivado'}`);
      cargarTrabajadores();
    } catch (_error) {
      toast.error('Error al cambiar el estado');
    }
  };

  const trabajadoresFiltrados = trabajadores.filter(t => 
    t.nombre_completo.toLowerCase().includes(busqueda.toLowerCase()) ||
    (t.cargo || '').toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="flex h-full flex-col gap-6">
      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-texto-principal)] flex items-center gap-2">
            <Users className="h-6 w-6 text-[var(--color-principal)]" />
            Gestión de Trabajadores
          </h1>
          <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
            Administra el talento humano del spa y consulta su rendimiento.
          </p>
        </div>
        <Boton 
          variante="primario" 
          onClick={() => {
            setTrabajadorSeleccionado(null);
            setModalTrabajador(true);
          }}
          claseExtra="w-full sm:w-auto shrink-0 justify-center"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nuevo Trabajador
        </Boton>
      </div>

      {/* Buscador */}
      <div className="flex bg-[var(--color-tarjetas)] p-4 rounded-xl border border-[var(--color-bordes)] shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--color-texto-secundario)]" />
          <input
            type="text"
            placeholder="Buscar por nombre o cargo..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-app)] pl-10 pr-4 text-sm focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] transition-all"
          />
        </div>
      </div>

      {/* Lista */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {cargando ? (
          <div className="col-span-full py-10 text-center text-[var(--color-texto-secundario)]">
            Cargando trabajadores...
          </div>
        ) : trabajadoresFiltrados.length === 0 ? (
          <div className="col-span-full py-10 text-center text-[var(--color-texto-secundario)]">
            {busqueda ? 'No se encontraron trabajadores que coincidan con la búsqueda.' : 'No hay trabajadores registrados.'}
          </div>
        ) : (
          trabajadoresFiltrados.map((t) => (
            <div key={t.id} className="bg-[var(--color-tarjetas)] rounded-xl border border-[var(--color-bordes)] p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-[var(--color-principal)]/10 flex items-center justify-center text-[var(--color-principal)] font-bold">
                    {t.nombre_completo.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold text-[var(--color-texto-principal)]">{t.nombre_completo}</h3>
                    <span className="text-xs text-[var(--color-texto-secundario)]">{t.cargo || 'Sin cargo'}</span>
                  </div>
                </div>
                <span className={`px-2 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                  t.estado === 'activo' 
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400'
                }`}>
                  {t.estado}
                </span>
              </div>
              
              <div className="text-xs text-[var(--color-texto-secundario)] mb-4 flex flex-col gap-1">
                <p><strong>Teléfono:</strong> {t.telefono || '-'}</p>
                <p><strong>Ingreso:</strong> {t.fecha_ingreso ? new Date(t.fecha_ingreso).toLocaleDateString() : '-'}</p>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-[var(--color-bordes)]">
                <Boton 
                  variante="fantasma" 
                  onClick={() => {
                    setTrabajadorSeleccionado(t);
                    setModalTrabajador(true);
                  }}
                  claseExtra="flex-1 justify-center !py-1.5 !px-2 text-xs"
                >
                  <Edit2 className="h-3 w-3 mr-1.5" /> Editar
                </Boton>
                <Boton 
                  variante="fantasma" 
                  onClick={() => {
                    setTrabajadorSeleccionado(t);
                    setModalHistorial(true);
                  }}
                  claseExtra="flex-1 justify-center !py-1.5 !px-2 text-xs text-black-600 dark:text-black-400 hover:bg-black-50 dark:hover:bg-black-900/20"
                >
                  <History className="h-3 w-3 mr-1.5" /> Ficha
                </Boton>
                <Boton 
                  variante="fantasma" 
                  onClick={() => alternarEstado(t.id, t.estado)}
                  claseExtra={`!py-1.5 !px-2 text-xs ${t.estado === 'activo' ? 'text-amber-600 hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/20' : 'text-emerald-600 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-900/20'}`}
                  title={t.estado === 'activo' ? 'Desactivar' : 'Activar'}
                >
                  <Power className="h-3 w-3" />
                </Boton>
              </div>
            </div>
          ))
        )}
      </div>

      <ModalTrabajador 
        abierto={modalTrabajador}
        alCerrar={() => setModalTrabajador(false)}
        trabajador={trabajadorSeleccionado}
        alGuardar={manejarGuardarTrabajador}
      />

      <ModalHistorialTrabajador
        abierto={modalHistorial}
        alCerrar={() => setModalHistorial(false)}
        trabajador={trabajadorSeleccionado}
      />
    </div>
  );
};
