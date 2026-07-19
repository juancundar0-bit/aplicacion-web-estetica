import { Search } from '@/tema/vanessa/iconos';
import { useState, useEffect } from 'react';

export const CampoBusqueda = ({ placeholder, alBuscar, valorDefecto = '' }) => {
  const [valor, setValor] = useState(valorDefecto);

  useEffect(() => {
    const timer = setTimeout(() => {
      alBuscar(valor);
    }, 300); // Debounce de 300ms
    return () => clearTimeout(timer);
  }, [valor, alBuscar]);

  return (
    <div className="relative w-full max-w-sm">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <Search className="h-4 w-4 text-[var(--color-texto-secundario)]" />
      </div>
      <input
        type="text"
        className="block w-full rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2 pl-10 pr-3 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
        placeholder={placeholder}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
      />
    </div>
  );
};

export default CampoBusqueda;
