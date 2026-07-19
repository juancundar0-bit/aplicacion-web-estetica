import { FormularioInicioSesion } from '../componentes/FormularioInicioSesion';

export const PaginaInicioSesion = () => {
  return (
    <section className="flex flex-col items-center">
      <div className="mb-6 w-full text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-texto-principal)]">
          Bienvenido de nuevo
        </h2>
        <p className="mt-2 text-sm text-[var(--color-texto-secundario)]">
          Ingresa tus credenciales para acceder al panel de control
        </p>
      </div>

      <FormularioInicioSesion />
    </section>
  );
};

export default PaginaInicioSesion;
