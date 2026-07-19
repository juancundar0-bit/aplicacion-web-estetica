import { useState, useRef, useEffect } from 'react';
import { LogOut, ChevronRight } from '@/tema/vanessa/iconos';
import { Avatar } from './Avatar';

export const MenuUsuario = ({ nombre = 'Administrador', onCerrarSesion }) => {
  const [abierto, setAbierto] = useState(false);
  const menuRef = useRef(null);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    const manejarClickFuera = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setAbierto(false);
      }
    };
    document.addEventListener('mousedown', manejarClickFuera);
    return () => document.removeEventListener('mousedown', manejarClickFuera);
  }, []);

  // Cerrar con Escape
  useEffect(() => {
    const manejarEscape = (e) => {
      if (e.key === 'Escape') setAbierto(false);
    };
    if (abierto) document.addEventListener('keydown', manejarEscape);
    return () => document.removeEventListener('keydown', manejarEscape);
  }, [abierto]);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setAbierto(!abierto)}
        className="flex items-center gap-2 rounded-lg p-1.5 transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-tarjetas)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)]"
        aria-label="Menú de usuario"
        aria-expanded={abierto}
        aria-haspopup="true"
      >
        <Avatar nombre={nombre} tamano="md" />
        <span className="hidden text-sm font-medium text-[var(--color-texto-principal)] md:block">{nombre}</span>
        <ChevronRight className={`hidden h-4 w-4 text-[var(--color-texto-secundario)] transition-transform duration-[var(--transicion-rapida)] md:block ${abierto ? 'rotate-90' : ''}`} />
      </button>

      {/* Dropdown */}
      {abierto && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 animate-[scaleIn_0.2s_ease-out] rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-1.5 shadow-2xl">
          {/* Info del usuario */}
          <div className="border-b border-[var(--color-bordes)] px-3 py-2.5">
            <p className="text-sm font-medium text-[var(--color-texto-principal)]">{nombre}</p>
            <p className="text-xs text-[var(--color-texto-secundario)]">Administrador</p>
          </div>

          {/* Opciones */}
          <div className="mt-1.5">
            <button
              onClick={() => {
                setAbierto(false);
                onCerrarSesion();
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[var(--color-texto-secundario)] transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-tarjetas)] hover:text-[var(--color-error)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)]"
            >
              <LogOut className="h-4 w-4" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MenuUsuario;
