import { Loader } from '@/tema/vanessa/iconos';

export const Boton = ({ 
  children, 
  onClick, 
  tipo = 'button', 
  variante = 'principal', 
  cargando = false, 
  deshabilitado = false,
  claseExtra = '',
  ...props 
}) => {
  const clasesBase = 'relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-lg px-6 py-3 font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--color-fondo-principal)] disabled:cursor-not-allowed disabled:opacity-70';
  
  const variantes = {
    principal: 'bg-[var(--color-principal)] text-[var(--color-fondo-principal)] hover:bg-[var(--color-principal-oscuro)] hover:shadow-lg hover:shadow-[var(--color-principal)]/20 focus:ring-[var(--color-principal)]',
    secundario: 'border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] text-[var(--color-texto-principal)] hover:border-[var(--color-principal-claro)] hover:bg-[var(--color-tarjetas)] focus:ring-[var(--color-bordes)]',
    texto: 'bg-transparent text-[var(--color-texto-secundario)] hover:text-[var(--color-principal)] focus:ring-[var(--color-principal)]'
  };

  const claseVariante = variantes[variante] || variantes.principal;

  return (
    <button
      type={tipo}
      onClick={onClick}
      disabled={deshabilitado || cargando}
      className={`${clasesBase} ${claseVariante} ${claseExtra}`}
      {...props}
    >
      {cargando && (
        <Loader className="h-5 w-5 animate-spin" />
      )}
      {!cargando && children}
      
      {/* Efecto de brillo premium (solo para el principal) */}
      {variante === 'principal' && !deshabilitado && !cargando && (
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent transition-transform duration-1000 hover:translate-x-full"></div>
      )}
    </button>
  );
};

export default Boton;
