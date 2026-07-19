import { Loader } from '@/tema/vanessa/iconos';

export const Spinner = ({ 
  className = '', 
  tamano = 'md', 
  color = 'principal' 
}) => {
  const tamanos = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
    xl: 'h-16 w-16'
  };

  const colores = {
    principal: 'text-[var(--color-principal)]',
    blanco: 'text-white',
    secundario: 'text-[var(--color-texto-secundario)]'
  };

  const claseTamano = tamanos[tamano] || tamanos.md;
  const claseColor = colores[color] || colores.principal;

  return (
    <Loader 
      className={`animate-spin ${claseTamano} ${claseColor} ${className}`} 
      aria-label="Cargando..."
    />
  );
};

export default Spinner;
