import { useState, useEffect, useRef } from 'react';
import { Search, User, CheckCircle, X } from '@/tema/vanessa/iconos';
import { useClientes } from '@/modulos/clientes/ganchos/useClientes';

export const BuscadorClienteInteligente = ({ onSelectCliente, clienteSeleccionado, onClear }) => {
  const [termino, setTermino] = useState('');
  const [mostrarDropdown, setMostrarDropdown] = useState(false);
  const dropdownRef = useRef(null);

  const { clientes, cargarClientes, cargando } = useClientes();

  // Búsqueda con debounce
  useEffect(() => {
    if (clienteSeleccionado) return; // No buscar si ya hay uno seleccionado

    const timer = setTimeout(() => {
      if (termino.trim().length >= 2) {
        cargarClientes({ busqueda: termino, limite: 10, activo: true });
        setMostrarDropdown(true);
      } else {
        setMostrarDropdown(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [termino, clienteSeleccionado, cargarClientes]);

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

  const manejarSeleccion = (cliente) => {
    onSelectCliente(cliente);
    setTermino('');
    setMostrarDropdown(false);
  };

  const limpiarSeleccion = () => {
    onClear();
    setTermino('');
  };

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {clienteSeleccionado ? (
        // Estado: Cliente Seleccionado
        <div className="flex w-full items-center justify-between rounded-lg border border-[var(--color-exito)] bg-[var(--color-exito)]/5 px-4 py-2.5 transition-colors">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-exito)]/20 text-[var(--color-exito)]">
              <CheckCircle className="h-4 w-4" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-[var(--color-texto-principal)]">
                {clienteSeleccionado.nombre} {clienteSeleccionado.apellidos}
              </span>
              <span className="text-xs text-[var(--color-texto-secundario)]">
                {clienteSeleccionado.whatsapp}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={limpiarSeleccion}
            className="rounded-full p-1.5 text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-error)]/10 hover:text-[var(--color-error)]"
            title="Cambiar cliente"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        // Estado: Buscador
        <div>
          <div className="relative flex items-center">
            <Search className="absolute left-3 h-4 w-4 text-[var(--color-texto-secundario)]" />
            <input
              type="text"
              placeholder="Buscar cliente por nombre o teléfono..."
              value={termino}
              onChange={(e) => setTermino(e.target.value)}
              onFocus={() => {
                if (clientes.length > 0) setMostrarDropdown(true);
              }}
              className="w-full rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-texto-principal)] placeholder:text-[var(--color-texto-secundario)]/50 transition-all hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
            />
          </div>

          {/* Dropdown de Resultados */}
          {mostrarDropdown && (
            <div className="absolute left-0 top-full z-10 mt-1 w-full overflow-hidden rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-lg animate-[fadeIn_0.2s_ease-out]">
              {cargando ? (
                <div className="flex items-center justify-center p-4 text-sm text-[var(--color-texto-secundario)]">
                  Buscando...
                </div>
              ) : clientes.length > 0 ? (
                <ul className="max-h-60 overflow-y-auto py-1">
                  {clientes.map((cliente) => (
                    <li key={cliente.id}>
                      <button
                        type="button"
                        onClick={() => manejarSeleccion(cliente)}
                        className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--color-fondo-secundario)]"
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-principal)]/10 text-[var(--color-principal)]">
                          <User className="h-4 w-4" />
                        </div>
                        <div className="flex flex-col overflow-hidden">
                          <span className="truncate text-sm font-medium text-[var(--color-texto-principal)]">
                            {cliente.nombre} {cliente.apellidos}
                          </span>
                          <span className="text-xs text-[var(--color-texto-secundario)]">
                            {cliente.whatsapp}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-center text-sm text-[var(--color-texto-secundario)]">
                  No se encontraron clientes.
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
