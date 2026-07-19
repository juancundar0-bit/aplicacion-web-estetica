import { dashboard } from '@/constantes/dashboard';

const estilosEstado = {
  confirmada: 'border-[var(--color-exito)]/30 bg-[var(--color-exito)]/10 text-[var(--color-exito)]',
  pendiente: 'border-[var(--color-advertencia)]/30 bg-[var(--color-advertencia)]/10 text-[var(--color-advertencia)]',
  enProceso: 'border-[var(--color-principal)]/30 bg-[var(--color-principal)]/10 text-[var(--color-principal)]',
  completada: 'border-[var(--color-exito)]/30 bg-[var(--color-exito)]/10 text-[var(--color-exito)]',
  cancelada: 'border-[var(--color-error)]/30 bg-[var(--color-error)]/10 text-[var(--color-error)]',
};

/**
 * Insignia — Badge visual para estados.
 * @param {object} props
 * @param {string} props.estado - Clave del estado (confirmada, pendiente, etc.)
 */
export const Insignia = ({ estado }) => {
  const etiqueta = dashboard.agenda.estados[estado] || estado;
  const clases = estilosEstado[estado] || estilosEstado.pendiente;

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${clases}`}>
      {etiqueta}
    </span>
  );
};

export default Insignia;
