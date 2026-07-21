import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X } from '@/tema/vanessa/iconos';

export const Modal = ({
  abierto,
  alCerrar,
  titulo,
  children,
  maxWidth = 'max-w-md'
}) => {
  useEffect(() => {
    if (abierto) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [abierto]);

  if (!abierto) return null;

  const modalContent = (
    <div className="fixed inset-0 z-[9999] flex overflow-y-auto p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity animate-[fadeIn_0.2s_ease-out]"
        onClick={alCerrar}
      />

      <div className={`relative m-auto flex w-full flex-col ${maxWidth} transform rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-fondo-principal)] p-6 shadow-2xl transition-all animate-[scaleIn_0.2s_ease-out]`}>
        <div className="mb-5 flex shrink-0 items-center justify-between">
          <h3 className="text-lg font-semibold text-[var(--color-texto-principal)]">
            {titulo}
          </h3>
          <button
            type="button"
            onClick={alCerrar}
            className="rounded-lg p-1 text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div>
          {children}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};

export default Modal;
