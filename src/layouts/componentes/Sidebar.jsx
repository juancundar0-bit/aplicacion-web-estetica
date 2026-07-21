import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  DollarSign,
  MessageSquare,
  Settings,
  ChevronsLeft,
  Scissors
} from '@/tema/vanessa/iconos';

const elementosMenu = [
  { ruta: '/', etiqueta: 'Dashboard', Icono: LayoutDashboard },
  { ruta: '/clientes', etiqueta: 'Clientes', Icono: Users },
  { ruta: '/trabajadores', etiqueta: 'Trabajadores', Icono: Users },
  { ruta: '/servicios', etiqueta: 'Servicios', Icono: Scissors },
  { ruta: '/agenda', etiqueta: 'Agenda', Icono: CalendarDays },
  { ruta: '/caja', etiqueta: 'Caja', Icono: DollarSign },
  { ruta: '/facturacion', etiqueta: 'Facturación', Icono: MessageSquare },
  { ruta: '/configuracion', etiqueta: 'Configuración', Icono: Settings },
];

export const ContenidoSidebar = ({ colapsado = false, onNavegar }) => {
  const location = useLocation();

  return (
    <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-2" aria-label="Navegación principal">
      {elementosMenu.map(({ ruta, etiqueta, Icono }) => {
        const activo = ruta === '/' ? location.pathname === '/' : location.pathname.startsWith(ruta);

        return (
          <NavLink
            key={ruta}
            to={ruta}
            onClick={onNavegar}
            className={`group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-[var(--transicion-normal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)] ${
              activo
                ? 'bg-[var(--color-principal)]/10 text-[var(--color-principal)]'
                : 'text-[var(--color-texto-secundario)] hover:bg-[var(--color-tarjetas)] hover:text-[var(--color-texto-principal)]'
            } ${colapsado ? 'justify-center' : ''}`}
            title={colapsado ? etiqueta : undefined}
            aria-current={activo ? 'page' : undefined}
          >
            <Icono className={`h-5 w-5 shrink-0 transition-colors duration-[var(--transicion-normal)] ${activo ? 'text-[var(--color-principal)]' : 'text-[var(--color-texto-secundario)] group-hover:text-[var(--color-texto-principal)]'}`} />
            {!colapsado && <span>{etiqueta}</span>}
          </NavLink>
        );
      })}
    </nav>
  );
};

export const Sidebar = ({ colapsado, onToggleColapsar }) => {
  return (
    <aside
      className={`fixed left-0 top-0 z-30 hidden h-screen flex-col border-r border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] transition-[width] duration-[var(--transicion-suave)] lg:flex ${
        colapsado ? 'w-[var(--sidebar-ancho-colapsado)]' : 'w-[var(--sidebar-ancho)]'
      }`}
    >
      {/* Cabecera: Logo + Nombre */}
      <div className={`flex items-center border-b border-[var(--color-bordes)] px-4 ${colapsado ? 'justify-center py-4' : 'gap-3 py-5'}`}>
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
        {!colapsado && (
          <div className="flex flex-col">
            <span className="text-sm font-semibold text-[var(--color-texto-principal)]">Vanessa Spa</span>
            <span className="text-[11px] text-[var(--color-texto-secundario)]">Panel Admin</span>
          </div>
        )}
      </div>

      {/* Menú */}
      <ContenidoSidebar colapsado={colapsado} />

      {/* Botón colapsar */}
      <div className="border-t border-[var(--color-bordes)] p-3">
        <button
          onClick={onToggleColapsar}
          className="flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--color-texto-secundario)] transition-colors duration-[var(--transicion-normal)] hover:bg-[var(--color-tarjetas)] hover:text-[var(--color-texto-principal)] focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)]"
          aria-label={colapsado ? 'Expandir menú' : 'Colapsar menú'}
        >
          <ChevronsLeft className={`h-5 w-5 transition-transform duration-[var(--transicion-suave)] ${colapsado ? 'rotate-180' : ''}`} />
          {!colapsado && <span>Colapsar</span>}
        </button>
      </div>
    </aside>
  );
};

export { elementosMenu };
export default Sidebar;
