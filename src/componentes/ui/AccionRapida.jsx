/**
 * AccionRapida — Botón de acción rápida reutilizable.
 * @param {object} props
 * @param {React.ReactNode} props.icono - Icono de Lucide React.
 * @param {string} props.etiqueta - Texto del botón.
 * @param {function} [props.onClick] - Callback al hacer clic.
 */
export const AccionRapida = ({ icono: Icono, etiqueta, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group flex flex-col items-center gap-2.5 rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-4 py-5 transition-all duration-[var(--transicion-suave)] hover:-translate-y-1 hover:border-[var(--color-principal)]/30 hover:bg-[var(--color-principal)]/5 hover:shadow-lg hover:shadow-[var(--color-principal)]/5 focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)]/40 active:scale-95"
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] text-[var(--color-principal)] transition-all duration-[var(--transicion-suave)] group-hover:border-[var(--color-principal)]/30 group-hover:bg-[var(--color-principal)]/10">
        {Icono}
      </div>
      <span className="text-xs font-medium text-[var(--color-texto-secundario)] transition-colors duration-[var(--transicion-suave)] group-hover:text-[var(--color-texto-principal)]">
        {etiqueta}
      </span>
    </button>
  );
};

export default AccionRapida;
