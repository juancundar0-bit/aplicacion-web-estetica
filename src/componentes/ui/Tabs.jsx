import { useState } from 'react';

export const Tabs = ({ pestanas, indicePorDefecto = 0, alCambiarPestana }) => {
  const [indiceActivo, setIndiceActivo] = useState(indicePorDefecto);

  const manejarCambio = (indice) => {
    setIndiceActivo(indice);
    if (alCambiarPestana) {
      alCambiarPestana(indice);
    }
  };

  return (
    <div className="w-full">
      <div className="border-b border-[var(--color-bordes)]">
        <nav className="-mb-px flex space-x-6 overflow-x-auto" aria-label="Tabs">
          {pestanas.map((pestana, index) => {
            const activo = index === indiceActivo;
            return (
              <button
                key={pestana.id || index}
                onClick={() => manejarCambio(index)}
                className={`
                  whitespace-nowrap border-b-2 py-4 px-1 text-sm font-medium transition-colors
                  ${activo 
                    ? 'border-[var(--color-principal)] text-[var(--color-principal)]' 
                    : 'border-transparent text-[var(--color-texto-secundario)] hover:border-[var(--color-bordes)] hover:text-[var(--color-texto-principal)]'
                  }
                `}
                aria-current={activo ? 'page' : undefined}
              >
                {pestana.etiqueta}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="mt-6">
        {pestanas[indiceActivo]?.contenido}
      </div>
    </div>
  );
};

export default Tabs;
