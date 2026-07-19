/**
 * TarjetaResumen — Tarjeta contenedora reutilizable con título y subtítulo.
 * Usada para agrupar secciones del Dashboard.
 * @param {object} props
 * @param {string} props.titulo - Título de la sección.
 * @param {string} [props.subtitulo] - Subtítulo opcional.
 * @param {React.ReactNode} props.children - Contenido interno.
 * @param {string} [props.className] - Clases adicionales.
 */
export const TarjetaResumen = ({ titulo, subtitulo, children, className = '' }) => {
  return (
    <div className={`rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 animate-[fadeIn_0.3s_ease-out_forwards] ${className}`}>
      <div className="mb-4">
        <h3 className="text-base font-semibold text-[var(--color-texto-principal)]">{titulo}</h3>
        {subtitulo && (
          <p className="mt-0.5 text-xs text-[var(--color-texto-secundario)]">{subtitulo}</p>
        )}
      </div>
      {children}
    </div>
  );
};

export default TarjetaResumen;
