import { useLocation } from 'react-router-dom';
import { Menu } from '@/tema/vanessa/iconos';
import { MenuUsuario } from '@/componentes/ui/MenuUsuario';
import { Breadcrumbs } from './Breadcrumbs';

const mapaModulos = {
  '/': 'Dashboard',
  '/clientes': 'Clientes',
  '/agenda': 'Agenda',
  '/caja': 'Caja',
  '/facturacion': 'Facturación',
  '/configuracion': 'Configuración',
};

export const Navbar = ({ onAbrirMenu, nombreUsuario, onCerrarSesion }) => {
  const location = useLocation();

  // Obtener el nombre del módulo actual
  const rutaBase = '/' + (location.pathname.split('/').filter(Boolean)[0] || '');
  const moduloActual = mapaModulos[rutaBase] || 'Panel';

  return (
    <header
      className="sticky top-0 z-20 flex h-[var(--navbar-alto)] items-center justify-between border-b border-[var(--color-bordes)] bg-[var(--color-fondo-principal)]/80 px-4 backdrop-blur-xl md:px-6"
    >
      {/* Lado izquierdo */}
      <div className="flex items-center gap-3">
        {/* Botón hamburguesa — solo móvil */}
        <button
          onClick={onAbrirMenu}
          className="rounded-lg p-2 text-[var(--color-texto-secundario)] transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-tarjetas)] hover:text-[var(--color-texto-principal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)] lg:hidden"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex flex-col">
          <h1 className="text-base font-semibold text-[var(--color-texto-principal)] lg:text-lg">{moduloActual}</h1>
          <div className="hidden lg:block">
            <Breadcrumbs />
          </div>
        </div>
      </div>

      {/* Lado derecho */}
      <div className="flex items-center gap-2">
        <MenuUsuario nombre={nombreUsuario} onCerrarSesion={onCerrarSesion} />
      </div>
    </header>
  );
};

export default Navbar;
