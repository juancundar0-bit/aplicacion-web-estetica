import { Link } from 'react-router-dom';
import { ArrowLeft } from '@/tema/vanessa/iconos';

export const Pagina404 = () => {
  return (
    <div className="flex min-h-screen w-full flex-col items-center justify-center bg-[var(--color-fondo-principal)] p-4 text-[var(--color-texto-principal)]">
      <div className="text-center animate-[fadeIn_0.4s_ease-out]">
        <h1 className="mb-4 text-9xl font-bold text-[var(--color-principal)]">404</h1>
        <h2 className="mb-4 text-2xl font-semibold">Página no encontrada</h2>
        <p className="mb-8 max-w-md text-[var(--color-texto-secundario)]">
          Lo sentimos, la página que intentas visitar no existe o ha sido movida.
        </p>
        
        <Link 
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--color-principal)] px-6 py-3 font-medium text-[var(--color-fondo-principal)] transition-colors hover:bg-[var(--color-principal-oscuro)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)] focus:ring-offset-2 focus:ring-offset-[var(--color-fondo-principal)]"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Volver al inicio</span>
        </Link>
      </div>
    </div>
  );
};

export default Pagina404;
