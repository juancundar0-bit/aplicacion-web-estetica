import { DollarSign, UserPlus, ArrowUpRight, ArrowDownRight } from '@/tema/vanessa/iconos';

const iconosPorTipo = {
  ingresoCaja: <ArrowUpRight className="h-4 w-4 text-[var(--color-exito)]" />,
  egresoCaja: <ArrowDownRight className="h-4 w-4 text-[var(--color-error)]" />,
  nuevoCliente: <UserPlus className="h-4 w-4 text-[var(--color-principal)]" />,
};

const colorFondoPorTipo = {
  ingresoCaja: 'bg-[var(--color-exito)]/10',
  egresoCaja: 'bg-[var(--color-error)]/10',
  nuevoCliente: 'bg-[var(--color-principal)]/10',
};

/**
 * ListaActividad — Lista de movimientos/actividad reciente.
 * @param {object} props
 * @param {Array} props.actividades - Array de objetos de actividad.
 * @param {string} props.textoVacio - Texto cuando no hay actividades.
 */
export const ListaActividad = ({ actividades, textoVacio }) => {
  if (!actividades || actividades.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-[var(--color-texto-secundario)]">
        {textoVacio}
      </p>
    );
  }

  const formatearHora = (fechaISO) => {
    const fecha = new Date(fechaISO);
    return fecha.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' });
  };

  const formatearMonto = (monto) => {
    if (monto === null || monto === undefined) return null;
    const positivo = monto >= 0;
    return (
      <span className={`text-sm font-semibold tabular-nums ${positivo ? 'text-[var(--color-exito)]' : 'text-[var(--color-error)]'}`}>
        {positivo ? '+' : ''}{monto.toLocaleString('es-CO', { style: 'currency', currency: 'COP', minimumFractionDigits: 0 })}
      </span>
    );
  };

  return (
    <ul className="flex flex-col gap-3">
      {actividades.map((act) => (
        <li
          key={act.id}
          className="flex items-center gap-3 rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-3 transition-colors duration-[var(--transicion-rapida)] hover:border-[var(--color-principal)]/20"
        >
          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${colorFondoPorTipo[act.tipo] || 'bg-[var(--color-fondo-secundario)]'}`}>
            {iconosPorTipo[act.tipo] || <DollarSign className="h-4 w-4 text-[var(--color-texto-secundario)]" />}
          </div>
          <div className="flex flex-1 flex-col gap-0.5 overflow-hidden">
            <span className="truncate text-sm text-[var(--color-texto-principal)]">{act.descripcion}</span>
            <span className="text-[11px] text-[var(--color-texto-secundario)]">{formatearHora(act.fecha)}</span>
          </div>
          {formatearMonto(act.monto)}
        </li>
      ))}
    </ul>
  );
};

export default ListaActividad;
