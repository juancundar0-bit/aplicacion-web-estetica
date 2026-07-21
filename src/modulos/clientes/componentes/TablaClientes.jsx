import { Insignia } from '@/componentes/ui/Insignia';
import { Eye, Edit, Trash2, Phone, MessageCircle, Copy, MoreHorizontal } from '@/tema/vanessa/iconos';
import { useState, useEffect } from 'react';
import { clientes as constClientes } from '../constantes/clientes';

export const TablaClientes = ({ 
  clientes, 
  cargando, 
  alVerDetalle
}) => {
  const col = constClientes.tabla.columnas;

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
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--color-bordes)]/50">
          {cargando && clientes.length === 0 ? (
            <tr>
              <td colSpan="4" className="py-12 text-center">
                <span className="text-sm text-[var(--color-texto-secundario)]">Cargando clientes...</span>
              </td>
            </tr>
          ) : !cargando && clientes.length === 0 ? (
            <tr>
              <td colSpan="4" className="py-12 text-center">
                <p className="text-sm text-[var(--color-texto-secundario)]">{constClientes.tabla.sinResultados}</p>
              </td>
            </tr>
          ) : (
            clientes.map((c) => (
              <tr 
                key={c.id} 
                onClick={() => alVerDetalle(c.id)}
                className="transition-colors duration-[var(--transicion-rapida)] hover:bg-[var(--color-fondo-secundario)] cursor-pointer"
              >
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
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TablaClientes;
