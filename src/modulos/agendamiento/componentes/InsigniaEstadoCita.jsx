const ESTADOS = {
  pendiente:  { etiqueta: 'Pendiente',  clase: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/30' },
  confirmada: { etiqueta: 'Confirmada', clase: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  completada: { etiqueta: 'Completada', clase: 'bg-[var(--color-exito)]/10 text-[var(--color-exito)] border-[var(--color-exito)]/30' },
  cancelada:  { etiqueta: 'Cancelada',  clase: 'bg-[var(--color-error)]/10 text-[var(--color-error)] border-[var(--color-error)]/30' },
  ausente:    { etiqueta: 'No asistió', clase: 'bg-gray-500/10 text-gray-400 border-gray-500/30' },
};

export const InsigniaEstadoCita = ({ estado }) => {
  const cfg = ESTADOS[estado] || ESTADOS.pendiente;
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize ${cfg.clase}`}>
      {cfg.etiqueta}
    </span>
  );
};
