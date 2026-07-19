import { Insignia } from '@/componentes/ui/Insignia';
import { Clock } from '@/tema/vanessa/iconos';
import { dashboard } from '@/constantes/dashboard';

/**
 * TablaProximasCitas — Tabla de las citas del día.
 * Componente específico del módulo Dashboard.
 * @param {object} props
 * @param {Array} props.citas - Array de objetos de citas.
 */
export const TablaProximasCitas = ({ citas }) => {
  const { columnas, sinCitas } = dashboard.agenda;

  if (!citas || citas.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10">
        <Clock className="h-8 w-8 text-[var(--color-texto-secundario)]/40" />
        <p className="text-sm text-[var(--color-texto-secundario)]">{sinCitas}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-bordes)]">
            <th className="pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{columnas.hora}</th>
            <th className="pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{columnas.cliente}</th>
            <th className="hidden pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)] sm:table-cell">{columnas.servicio}</th>
            <th className="pb-3 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{columnas.estado}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-bordes)]/50">
          {citas.map((cita) => (
            <tr
              key={cita.id}
              className="transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-fondo-secundario)]"
            >
              <td className="py-3 pr-4">
                <span className="font-medium tabular-nums text-[var(--color-texto-principal)]">{cita.hora}</span>
              </td>
              <td className="py-3 pr-4 text-[var(--color-texto-principal)]">{cita.cliente}</td>
              <td className="hidden py-3 pr-4 text-[var(--color-texto-secundario)] sm:table-cell">{cita.servicio}</td>
              <td className="py-3">
                <Insignia estado={cita.estado} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TablaProximasCitas;
