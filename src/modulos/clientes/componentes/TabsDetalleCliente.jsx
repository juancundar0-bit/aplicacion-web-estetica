import { Tabs } from '@/componentes/ui/Tabs';
import { clientes as constClientes } from '../constantes/clientes';

export const TabsDetalleCliente = ({ cliente }) => {
  const p = constClientes.detalle.pestanas;

  const pestanas = [
    {
      id: 'info',
      etiqueta: p.informacion,
      contenido: (
        <div className="animate-[fadeIn_0.3s_ease-out]">
          <h3 className="mb-4 text-lg font-semibold text-[var(--color-texto-principal)]">{constClientes.detalle.infoAdicional}</h3>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">WhatsApp</dt>
              <dd className="mt-1 text-sm text-[var(--color-texto-principal)]">{cliente?.whatsapp}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">Teléfono Secundario</dt>
              <dd className="mt-1 text-sm text-[var(--color-texto-principal)]">{cliente?.telefono_secundario || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">Sexo</dt>
              <dd className="mt-1 text-sm text-[var(--color-texto-principal)]">{cliente?.sexo || '-'}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">Fecha de Nacimiento</dt>
              <dd className="mt-1 text-sm text-[var(--color-texto-principal)]">
                {cliente?.fecha_nacimiento ? new Date(cliente.fecha_nacimiento).toLocaleDateString('es-CO') : '-'}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">Dirección</dt>
              <dd className="mt-1 text-sm text-[var(--color-texto-principal)]">{cliente?.direccion || '-'}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm font-medium text-[var(--color-texto-secundario)]">Notas</dt>
              <dd className="mt-1 whitespace-pre-wrap text-sm text-[var(--color-texto-principal)]">
                {cliente?.notas || 'Sin notas registradas.'}
              </dd>
            </div>
          </dl>
        </div>
      )
    },
    {
      id: 'servicios',
      etiqueta: p.servicios,
      contenido: <div className="py-8 text-center text-[var(--color-texto-secundario)]">Módulo de servicios disponible próximamente (Sprint 5)</div>
    },
    {
      id: 'pagos',
      etiqueta: p.pagos,
      contenido: <div className="py-8 text-center text-[var(--color-texto-secundario)]">Módulo de pagos disponible próximamente (Sprint 6)</div>
    },
    {
      id: 'facturas',
      etiqueta: p.facturas,
      contenido: <div className="py-8 text-center text-[var(--color-texto-secundario)]">Módulo de facturas disponible próximamente (Sprint 7)</div>
    },
    {
      id: 'agenda',
      etiqueta: p.agenda,
      contenido: <div className="py-8 text-center text-[var(--color-texto-secundario)]">Módulo de agenda disponible próximamente (Sprint 5)</div>
    }
  ];

  return <Tabs pestanas={pestanas} />;
};

export default TabsDetalleCliente;
