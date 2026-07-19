import { ChevronLeft, ChevronRight } from '@/tema/vanessa/iconos';

export const Paginacion = ({ paginaActual, totalPaginas, alCambiarPagina }) => {
  if (totalPaginas <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-[var(--color-bordes)] px-4 py-3 sm:px-6">
      <div className="flex flex-1 justify-between sm:hidden">
        <button
          onClick={() => alCambiarPagina(paginaActual - 1)}
          disabled={paginaActual === 1}
          className="relative inline-flex items-center rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-4 py-2 text-sm font-medium text-[var(--color-texto-principal)] hover:bg-[var(--color-fondo-secundario)] disabled:opacity-50"
        >
          Anterior
        </button>
        <button
          onClick={() => alCambiarPagina(paginaActual + 1)}
          disabled={paginaActual === totalPaginas}
          className="relative ml-3 inline-flex items-center rounded-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-4 py-2 text-sm font-medium text-[var(--color-texto-principal)] hover:bg-[var(--color-fondo-secundario)] disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>
      
      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--color-texto-secundario)]">
            Página <span className="font-medium text-[var(--color-texto-principal)]">{paginaActual}</span> de{' '}
            <span className="font-medium text-[var(--color-texto-principal)]">{totalPaginas}</span>
          </p>
        </div>
        <div>
          <nav className="isolate inline-flex -space-x-px rounded-lg shadow-sm" aria-label="Pagination">
            <button
              onClick={() => alCambiarPagina(paginaActual - 1)}
              disabled={paginaActual === 1}
              className="relative inline-flex items-center rounded-l-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-2 py-2 text-[var(--color-texto-secundario)] hover:bg-[var(--color-fondo-secundario)] disabled:opacity-50"
            >
              <span className="sr-only">Anterior</span>
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => alCambiarPagina(paginaActual + 1)}
              disabled={paginaActual === totalPaginas}
              className="relative inline-flex items-center rounded-r-lg border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-2 py-2 text-[var(--color-texto-secundario)] hover:bg-[var(--color-fondo-secundario)] disabled:opacity-50"
            >
              <span className="sr-only">Siguiente</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Paginacion;
