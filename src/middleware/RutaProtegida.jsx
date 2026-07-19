import { Navigate, Outlet } from 'react-router-dom';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';

export const RutaProtegida = () => {
  const { sesion, cargando } = usarAutenticacion();

  if (cargando) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[var(--color-fondo-principal)] text-[var(--color-principal)]">
        {/* Placeholder del Spinner (se implementará en la Parte 3) */}
        <span>Cargando...</span>
      </div>
    );
  }

  if (!sesion) {
    return <Navigate to="/iniciar-sesion" replace />;
  }

  return <Outlet />;
};
