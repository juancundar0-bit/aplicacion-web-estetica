import { Navigate, Outlet } from 'react-router-dom';
import { useAutenticacion } from '@/ganchos/useAutenticacion';

export const RutaProtegida = () => {
  const { sesion, cargando } = useAutenticacion();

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
