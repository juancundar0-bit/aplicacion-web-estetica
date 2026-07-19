import { Insignia } from '@/componentes/ui/Insignia';
import { DropdownAcciones } from '@/componentes/ui/DropdownAcciones';
import { Eye, Edit, Trash2, Phone, MessageCircle, Copy } from '@/tema/vanessa/iconos';
import { clientes as constClientes } from '../constantes/clientes';

export const TablaClientes = ({ 
  clientes, 
  cargando, 
  alVerDetalle, 
  alEditar, 
  alDesactivar 
}) => {
  const col = constClientes.tabla.columnas;
  const acc = constClientes.acciones;

  const copiarAlPortapapeles = (texto) => {
    navigator.clipboard.writeText(texto);
  };

  const formatearFecha = (fecha) => {
    if (!fecha) return 'Sin visitas';
    return new Date(fecha).toLocaleDateString('es-CO');
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--color-bordes)]">
            <th className="pb-3 pr-4 pl-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{col.nombre}</th>
            <th className="pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{col.whatsapp}</th>
            <th className="hidden pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)] md:table-cell">{col.ultimaVisita}</th>
            <th className="pb-3 pr-4 text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{col.estado}</th>
            <th className="pb-3 pr-4 text-right text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">{col.acciones}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-bordes)]/50">
          {cargando && clientes.length === 0 ? (
            <tr>
              <td colSpan="5" className="py-12 text-center">
                <span className="text-sm text-[var(--color-texto-secundario)]">Cargando clientes...</span>
              </td>
            </tr>
          ) : !cargando && clientes.length === 0 ? (
            <tr>
              <td colSpan="5" className="py-12 text-center">
                <p className="text-sm text-[var(--color-texto-secundario)]">{constClientes.tabla.sinResultados}</p>
              </td>
            </tr>
          ) : (
            clientes.map((c) => (
              <tr key={c.id} className="transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-fondo-secundario)]">
                <td className="py-3 pl-4 pr-4">
                  <div className="flex flex-col">
                    <span className="font-medium text-[var(--color-texto-principal)]">{c.nombre} {c.apellidos}</span>
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span className="tabular-nums text-[var(--color-texto-secundario)]">{c.whatsapp}</span>
                </td>
                <td className="hidden py-3 pr-4 text-[var(--color-texto-secundario)] md:table-cell">
                  {formatearFecha(c.fecha_ultimo_servicio)}
                </td>
                <td className="py-3 pr-4">
                  <Insignia 
                    estado={c.activo ? 'activo' : 'inactivo'} 
                  />
                </td>
                <td className="py-3 pr-4 text-right">
                  <DropdownAcciones
                    acciones={[
                      { etiqueta: acc.ver, icono: <Eye className="h-4 w-4" />, onClick: () => alVerDetalle(c.id) },
                      { etiqueta: acc.editar, icono: <Edit className="h-4 w-4" />, onClick: () => alEditar(c.id) },
                      { etiqueta: acc.copiarWhatsApp, icono: <Copy className="h-4 w-4" />, onClick: () => copiarAlPortapapeles(c.whatsapp) },
                      { etiqueta: acc.abrirWhatsApp, icono: <MessageCircle className="h-4 w-4" />, onClick: () => window.open(`https://wa.me/${c.whatsapp.replace('+', '')}`, '_blank') },
                      { etiqueta: acc.llamar, icono: <Phone className="h-4 w-4" />, onClick: () => window.open(`tel:${c.whatsapp}`, '_self') },
                      { etiqueta: acc.desactivar, icono: <Trash2 className="h-4 w-4" />, onClick: () => alDesactivar(c) }
                    ]}
                  />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TablaClientes;
