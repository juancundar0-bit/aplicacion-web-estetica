export const Avatar = ({ nombre = '', tamano = 'md' }) => {
  const iniciales = nombre
    .split(' ')
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  const tamanos = {
    sm: 'h-8 w-8 text-xs',
    md: 'h-9 w-9 text-sm',
    lg: 'h-11 w-11 text-base'
  };

  const claseTamano = tamanos[tamano] || tamanos.md;

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] font-semibold text-[var(--color-principal)] ${claseTamano}`}
      aria-label={`Avatar de ${nombre || 'usuario'}`}
    >
      {iniciales}
    </div>
  );
};

export default Avatar;
