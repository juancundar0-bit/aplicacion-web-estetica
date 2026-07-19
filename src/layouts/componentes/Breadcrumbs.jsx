import { useLocation } from 'react-router-dom';
import { ChevronRight } from '@/tema/vanessa/iconos';
import React from 'react';

const mapaRutas = {
  '': 'Dashboard',
  'clientes': 'Clientes',
  'agenda': 'Agenda',
  'caja': 'Caja',
  'facturacion': 'Facturación',
  'configuracion': 'Configuración',
  'nuevo': 'Nuevo',
  'editar': 'Editar',
  'detalle': 'Detalle',
};

export const Breadcrumbs = () => {
  const location = useLocation();
  const segmentos = location.pathname.split('/').filter(Boolean);

  // Si no hay segmentos, estamos en la raíz
  if (segmentos.length === 0) {
    return (
      <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-sm">
        <span className="font-medium text-[var(--color-texto-principal)]">
          Dashboard
        </span>
      </nav>
    );
  }

  return (
    <nav aria-label="Breadcrumbs" className="flex items-center gap-1.5 text-sm">
      {segmentos.map((segmento, index) => {
        const etiqueta = mapaRutas[segmento] || segmento.charAt(0).toUpperCase() + segmento.slice(1);
        const esUltimo = index === segmentos.length - 1;

        return (
          <React.Fragment key={segmento + index}>
            {index > 0 && (
              <ChevronRight className="mx-1 h-3.5 w-3.5 text-[var(--color-texto-secundario)]/50" />
            )}
            <span
              className={
                esUltimo
                  ? 'font-medium text-[var(--color-texto-principal)]'
                  : 'text-[var(--color-texto-secundario)]'
              }
            >
              {etiqueta}
            </span>
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
