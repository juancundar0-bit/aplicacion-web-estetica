import { PhoneInput } from 'react-international-phone';
import 'react-international-phone/style.css';
import { forwardRef } from 'react';

export const InputTelefono = forwardRef(({ 
  label, 
  error, 
  requerido, 
  className = '', 
  value, 
  onChange, 
  disabled,
  name
}, ref) => {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label className="text-sm font-medium text-[var(--color-texto-principal)]">
          {label} {requerido && <span className="text-[var(--color-error)]">*</span>}
        </label>
      )}
      <div className="relative">
        <PhoneInput
          defaultCountry="co"
          value={value}
          onChange={(phone) => onChange({ target: { name, value: phone } })}
          disabled={disabled}
          ref={ref}
          inputClassName={`!w-full !rounded-xl !border ${error ? '!border-[var(--color-error)] !focus:border-[var(--color-error)] !focus:ring-[var(--color-error)]' : '!border-[var(--color-bordes)] !focus:border-[var(--color-primario)] !focus:ring-[var(--color-primario)]'} !bg-[var(--color-tarjetas)] !px-4 !py-2.5 !text-sm !text-[var(--color-texto-principal)] !placeholder:text-[var(--color-texto-secundario)] !transition-colors !focus:outline-none !focus:ring-2 !focus:ring-opacity-20 !disabled:cursor-not-allowed !disabled:opacity-50`}
          countrySelectorStyleProps={{
            buttonClassName: `!rounded-l-xl !border-y !border-l ${error ? '!border-[var(--color-error)]' : '!border-[var(--color-bordes)]'} !bg-[var(--color-fondo-secundario)] !px-3 !transition-colors !hover:bg-[var(--color-bordes)]`,
          }}
        />
      </div>
      {error && (
        <span className="text-xs font-medium text-[var(--color-error)] animate-[fadeIn_0.2s_ease-in-out]">
          {error}
        </span>
      )}
    </div>
  );
});

InputTelefono.displayName = 'InputTelefono';
