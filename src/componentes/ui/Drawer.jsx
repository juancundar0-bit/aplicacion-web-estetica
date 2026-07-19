import { useEffect, useRef } from 'react';
import { X } from '@/tema/vanessa/iconos';

export const Drawer = ({ abierto, onCerrar, children }) => {
  const drawerRef = useRef(null);

  // Cerrar con Escape
  useEffect(() => {
    const manejarEscape = (e) => {
      if (e.key === 'Escape' && abierto) onCerrar();
    };
    document.addEventListener('keydown', manejarEscape);
    return () => document.removeEventListener('keydown', manejarEscape);
  }, [abierto, onCerrar]);

  // Bloquear scroll del body cuando está abierto
  useEffect(() => {
    if (abierto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [abierto]);

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity duration-[var(--transicion-suave)] ${
          abierto ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onCerrar}
        aria-hidden="true"
      />

      {/* Panel lateral */}
      <aside
        ref={drawerRef}
        className={`fixed left-0 top-0 z-50 flex h-full w-[var(--sidebar-ancho)] flex-col bg-[var(--color-fondo-secundario)] shadow-2xl transition-transform duration-[var(--transicion-suave)] ${
          abierto ? 'translate-x-0' : '-translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Menú de navegación"
      >
        {/* Botón de cerrar */}
        <button
          onClick={onCerrar}
          className="absolute right-3 top-3 rounded-lg p-1.5 text-[var(--color-texto-secundario)] transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-tarjetas)] hover:text-[var(--color-texto-principal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)]"
          aria-label="Cerrar menú"
        >
          <X className="h-5 w-5" />
        </button>

        {children}
      </aside>
    </>
  );
};

export default Drawer;
