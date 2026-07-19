import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from '@/tema/vanessa/iconos';

export const Input = forwardRef(({ 
  id,
  label,
  tipo = 'text',
  error,
  icono: Icono,
  claseExtra = '',
  ...props 
}, ref) => {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const esPassword = tipo === 'password';
  const tipoFinal = esPassword ? (mostrarPassword ? 'text' : 'password') : tipo;

  return (
    <div className={`flex w-full flex-col gap-1.5 ${claseExtra}`}>
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[var(--color-texto-principal)]">
          {label}
        </label>
      )}
      
      <div className="relative flex items-center">
        {Icono && (
          <div className="absolute left-3 flex h-full items-center text-[var(--color-texto-secundario)]">
            <Icono className="h-5 w-5" />
          </div>
        )}
        
        <input
          id={id}
          ref={ref}
          type={tipoFinal}
          className={`
            w-full rounded-lg border bg-[var(--color-fondo-secundario)] py-2.5 text-[var(--color-texto-principal)] transition-all
            ${Icono ? 'pl-10' : 'pl-4'}
            ${esPassword ? 'pr-10' : 'pr-4'}
            ${error 
              ? 'border-[var(--color-error)] focus:border-[var(--color-error)] focus:ring-1 focus:ring-[var(--color-error)]' 
              : 'border-[var(--color-bordes)] hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:ring-1 focus:ring-[var(--color-principal)] focus:outline-none'
            }
            placeholder:text-[var(--color-texto-secundario)]/50
            disabled:cursor-not-allowed disabled:opacity-60
          `}
          {...props}
        />

        {esPassword && (
          <button
            type="button"
            onClick={() => setMostrarPassword(!mostrarPassword)}
            className="absolute right-3 flex h-full items-center text-[var(--color-texto-secundario)] transition-colors hover:text-[var(--color-principal)] focus:outline-none"
            aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          >
            {mostrarPassword ? (
              <EyeOff className="h-5 w-5" />
            ) : (
              <Eye className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p className="text-sm text-[var(--color-error)] animate-[fadeIn_0.2s_ease-out]">
          {error}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
