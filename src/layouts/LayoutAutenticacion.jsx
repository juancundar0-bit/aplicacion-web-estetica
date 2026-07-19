import { Outlet } from 'react-router-dom';

export const LayoutAutenticacion = () => {
  return (
    <div className="flex min-h-screen w-full flex-col bg-[var(--color-fondo-principal)] text-[var(--color-texto-principal)]">
      {/* Decoración de fondo sutil */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        <div className="h-[500px] w-[500px] rounded-full bg-[var(--color-principal)] opacity-5 blur-[120px]"></div>
      </div>

      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4">
        {/* Cabecera / Logo */}
        <header className="mb-8 text-center animate-[fadeIn_0.5s_ease-out]">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] shadow-lg">
            <img 
              src="/src/activos/logo/logo.jpeg" 
              alt="Vanessa Spa Logo" 
              className="h-full w-full object-cover"
              onError={(e) => {
                // Fallback si no hay logo
                e.target.style.display = 'none';
                e.target.nextSibling.style.display = 'flex';
              }}
            />
            <div className="hidden h-full w-full items-center justify-center text-2xl font-bold text-[var(--color-principal)]">VS</div>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">Vanessa Spa</h1>
          <p className="mt-2 text-sm text-[var(--color-texto-secundario)]">Panel de Administración</p>
        </header>

        {/* Área Principal (Formulario) */}
        <main className="w-full max-w-md animate-[slideUp_0.4s_ease-out_forwards]">
          <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]/80 p-8 shadow-2xl backdrop-blur-xl">
            <Outlet />
          </div>
        </main>
        
        {/* Footer */}
        <footer className="mt-8 text-center text-xs text-[var(--color-texto-secundario)] animate-[fadeIn_0.6s_ease-out_forwards]">
          &copy; {new Date().getFullYear()} Vanessa Spa. Todos los derechos reservados.
        </footer>
      </div>
    </div>
  );
};
