import { useState, useEffect, useRef } from 'react';
import { Search, Scissors, Plus, X, Tag, Timer } from '@/tema/vanessa/iconos';
import { useServicios } from '../ganchos/useServicios';

const formatearPrecio = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 }).format(valor);

export const SelectorServiciosMultiple = ({ onCambioServicios, serviciosSeleccionados = [] }) => {
  const [termino, setTermino] = useState('');
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const { servicios, cargarServicios, cargando } = useServicios();

  useEffect(() => {
    // Solo cargamos los activos
    cargarServicios({ busqueda: termino, soloActivos: true });
  }, [termino, cargarServicios]);

  // Cerrar dropdown al hacer click fuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setMostrarDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const agregarServicio = (servicio) => {
    // Evitar agregar si ya está seleccionado
    if (serviciosSeleccionados.find(s => s.id === servicio.id)) {
      setMostrarDropdown(false);
      setTermino('');
      return;
    }
    
    // Al agregarlo, copiamos su precio_base como precio_cobrado
    const nuevo = { ...servicio, precio_cobrado: servicio.precio_base };
    onCambioServicios([...serviciosSeleccionados, nuevo]);
    setTermino('');
    setMostrarDropdown(false);
  };

  const quitarServicio = (id) => {
    onCambioServicios(serviciosSeleccionados.filter(s => s.id !== id));
  };

  const actualizarPrecioCobrado = (id, nuevoPrecio) => {
    onCambioServicios(serviciosSeleccionados.map(s => 
      s.id === id ? { ...s, precio_cobrado: parseFloat(nuevoPrecio) || 0 } : s
    ));
  };

  const serviciosDisponibles = servicios.filter(
    s => !serviciosSeleccionados.find(sel => sel.id === s.id)
  );

  return (
    <div className="flex w-full flex-col gap-3">
      {/* Buscador para agregar */}
      <div className="relative w-full" ref={dropdownRef}>
        <div className="relative flex items-center">
          <Search className="absolute left-3 h-4 w-4 text-[var(--color-texto-secundario)]" />
          <input
            type="text"
            placeholder="Buscar y añadir servicio a la cita..."
            value={termino}
            onChange={(e) => setTermino(e.target.value)}
            onFocus={() => setMostrarDropdown(true)}
            className="w-full rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-texto-principal)] placeholder:text-[var(--color-texto-secundario)]/50 transition-all hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
          />
        </div>

        {mostrarDropdown && (
          <div className="absolute left-0 top-full z-10 mt-1 w-full overflow-hidden rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-lg animate-[fadeIn_0.2s_ease-out]">
            {cargando && serviciosDisponibles.length === 0 ? (
              <div className="flex items-center justify-center p-4 text-sm text-[var(--color-texto-secundario)]">
                Buscando...
              </div>
            ) : serviciosDisponibles.length > 0 ? (
              <ul className="max-h-60 overflow-y-auto py-1">
                {serviciosDisponibles.map((servicio) => (
                  <li key={servicio.id}>
                    <button
                      type="button"
                      onClick={() => agregarServicio(servicio)}
                      className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--color-fondo-secundario)]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-principal)]/10 text-[var(--color-principal)]">
                          <Scissors className="h-4 w-4" />
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-[var(--color-texto-principal)]">
                            {servicio.nombre}
                          </span>
                          <span className="flex items-center gap-2 text-xs text-[var(--color-texto-secundario)]">
                            <span className="flex items-center gap-1"><Timer className="h-3 w-3"/> {servicio.duracion_minutos} min</span>
                            <span className="flex items-center gap-1"><Tag className="h-3 w-3"/> {formatearPrecio(servicio.precio_base)}</span>
                          </span>
                        </div>
                      </div>
                      <Plus className="h-4 w-4 text-[var(--color-texto-secundario)] opacity-0 transition-opacity group-hover:opacity-100" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 text-center text-sm text-[var(--color-texto-secundario)]">
                {termino ? 'No se encontraron servicios.' : 'Todos los servicios ya están seleccionados.'}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Lista de Seleccionados */}
      {serviciosSeleccionados.length > 0 && (
        <div className="flex flex-col gap-2 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)]/50 p-3">
          <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-texto-secundario)]">
            Servicios en la cita
          </span>
          <div className="flex flex-col gap-2">
            {serviciosSeleccionados.map((servicio) => (
              <div key={servicio.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-3 shadow-sm">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-[var(--color-texto-principal)]">
                    {servicio.nombre}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[var(--color-texto-secundario)]">
                    <Timer className="h-3 w-3" /> {servicio.duracion_minutos} min
                  </span>
                </div>
                
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center">
                    <label className="text-[11px] font-medium text-[var(--color-texto-secundario)] sm:hidden">
                      Precio a cobrar
                    </label>
                    <div className="relative">
                      <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-[var(--color-texto-secundario)]">$</span>
                      <input
                        type="number"
                        min="0"
                        step="100"
                        value={servicio.precio_cobrado}
                        onChange={(e) => actualizarPrecioCobrado(servicio.id, e.target.value)}
                        className="w-24 rounded-md border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-1 pl-6 pr-2 text-right text-sm font-semibold text-[var(--color-texto-principal)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
                        title="Modificar precio para esta cita"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => quitarServicio(servicio.id)}
                    className="rounded-full p-1.5 text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-error)]/10 hover:text-[var(--color-error)]"
                    title="Quitar servicio"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
