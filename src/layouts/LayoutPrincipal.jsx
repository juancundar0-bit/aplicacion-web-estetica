import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';
import { Sidebar, ContenidoSidebar } from './componentes/Sidebar';
import { Navbar } from './componentes/Navbar';
import { Footer } from './componentes/Footer';
import { Drawer } from '@/componentes/ui/Drawer';

export const LayoutPrincipal = () => {
  const { usuario, cerrarSesion } = usarAutenticacion();
  const [drawerAbierto, setDrawerAbierto] = useState(false);
  const [sidebarColapsado, setSidebarColapsado] = useState(false);
  const location = useLocation();

  const nombreUsuario = usuario?.user_metadata?.nombre_completo || usuario?.email || 'Administrador';

  return (
    <div className="flex min-h-screen bg-[var(--color-fondo-principal)]">
      {/* Sidebar Desktop */}
      <Sidebar
        colapsado={sidebarColapsado}
        onToggleColapsar={() => setSidebarColapsado(!sidebarColapsado)}
      />

      {/* Drawer Móvil */}
      <Drawer abierto={drawerAbierto} onCerrar={() => setDrawerAbierto(false)}>
        {/* Logo en Drawer */}
        <div className="flex items-center gap-3 border-b border-[var(--color-bordes)] px-4 py-5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]">
            <img
              src="/src/activos/logo/logo.jpeg"
              alt="Vanessa Spa Logo"
              className="h-full w-full object-cover"
              onError={(e) => {
                e.target.style.display = 'none';
                if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
              }}
            />
            <span className="hidden items-center justify-center text-sm font-bold text-[var(--color-principal)]">VS</span>
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-[var(--color-texto-principal)]">Vanessa Spa</span>
            <span className="text-[11px] text-[var(--color-texto-secundario)]">Panel Admin</span>
          </div>
        </div>

        {/* Menú en Drawer */}
        <ContenidoSidebar onNavegar={() => setDrawerAbierto(false)} />
      </Drawer>

      {/* Contenido principal */}
      <div
        className={`flex min-h-screen flex-1 flex-col transition-[margin] duration-[var(--transicion-suave)] ${
          sidebarColapsado ? 'lg:ml-[var(--sidebar-ancho-colapsado)]' : 'lg:ml-[var(--sidebar-ancho)]'
        }`}
      >
        <Navbar
          onAbrirMenu={() => setDrawerAbierto(true)}
          nombreUsuario={nombreUsuario}
          onCerrarSesion={cerrarSesion}
        />

        {/* Área de contenido con transición de página */}
        <main className="flex-1 p-4 md:p-6" key={location.pathname}>
          <div className="animate-[fadeInPage_0.25s_ease-out_forwards]">
            <Outlet />
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default LayoutPrincipal;
