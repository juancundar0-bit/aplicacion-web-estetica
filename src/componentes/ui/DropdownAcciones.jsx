import { useState, useRef, useEffect } from 'react';
import { MoreHorizontal } from '@/tema/vanessa/iconos';

export const DropdownAcciones = ({ acciones }) => {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handleClickFuera = (event) => {
      if (ref.current && !ref.current.contains(event.target)) {
        setAbierto(false);
      }
    };
    document.addEventListener('mousedown', handleClickFuera);
    return () => document.removeEventListener('mousedown', handleClickFuera);
  }, []);

  return (
    <div className="relative inline-block text-left" ref={ref}>
      <div>
        <button
          type="button"
          onClick={() => setAbierto(!abierto)}
          className="flex items-center justify-center rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-2 text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)] focus:outline-none"
        >
          <MoreHorizontal className="h-5 w-5" />
        </button>
      </div>

      {abierto && (
        <div className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] shadow-lg focus:outline-none animate-[scaleIn_0.15s_ease-out]">
          <div className="py-1">
            {acciones.map((accion, i) => (
              <button
                key={i}
                onClick={() => {
                  setAbierto(false);
                  accion.onClick();
                }}
                className="group flex w-full items-center gap-2 px-4 py-2 text-sm text-[var(--color-texto-secundario)] hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
              >
                {accion.icono && <span className="text-[var(--color-texto-secundario)] group-hover:text-[var(--color-principal)]">{accion.icono}</span>}
                {accion.etiqueta}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default DropdownAcciones;
