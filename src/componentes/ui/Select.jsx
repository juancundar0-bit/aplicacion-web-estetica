import { forwardRef } from 'react';

export const Select = forwardRef(({ label, error, opciones = [], className = '', ...props }, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label htmlFor={props.id || props.name} className="text-sm font-medium text-[var(--color-texto-principal)]">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          id={props.id || props.name}
          className={`w-full appearance-none rounded-xl border bg-[var(--color-fondo-secundario)] px-4 py-2.5 text-sm text-[var(--color-texto-principal)] transition-colors focus:outline-none focus:ring-1 disabled:opacity-60 disabled:cursor-not-allowed ${
            error
              ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-[var(--color-error)]'
              : 'border-[var(--color-bordes)] focus:border-[var(--color-principal)] focus:ring-[var(--color-principal)]'
          }`}
          {...props}
        >
          {opciones.map((opcion, i) => (
            <option key={i} value={opcion.valor}>
              {opcion.etiqueta}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-[var(--color-texto-secundario)]">
          <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </div>
      </div>
      {error && (
        <p className="text-xs text-[var(--color-error)] animate-[fadeIn_0.2s_ease-out]">
          {error}
        </p>
      )}
    </div>
  );
});

Select.displayName = 'Select';

export default Select;
