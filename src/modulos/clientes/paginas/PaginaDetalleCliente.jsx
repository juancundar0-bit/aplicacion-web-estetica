import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { usarClientes } from '../ganchos/usarClientes';
import { clientes as constClientes } from '../constantes/clientes';
import { TabsDetalleCliente } from '../componentes/TabsDetalleCliente';
import { ArrowLeft, Edit, Loader, User } from '@/tema/vanessa/iconos';
import { Boton } from '@/componentes/ui/Boton';
import { Insignia } from '@/componentes/ui/Insignia';
import { toast } from 'react-hot-toast';

export const PaginaDetalleCliente = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { obtenerDetalle, cargando } = usarClientes();
  const [cliente, setCliente] = useState(null);

  useEffect(() => {
    const cargarDetalle = async () => {
      try {
        const datos = await obtenerDetalle(id);
        setCliente(datos);
      } catch (err) {
        toast.error(constClientes.mensajes.errorCarga);
        navigate('/clientes');
      }
    };
    cargarDetalle();
  }, [id, obtenerDetalle, navigate]);

  if (cargando && !cliente) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-[var(--color-principal)]" />
      </div>
    );
  }

  if (!cliente) return null;

  return (
    <div className="flex flex-col gap-6 animate-[fadeInPage_0.25s_ease-out]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/clientes')}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-principal)]/10 text-[var(--color-principal)]">
              <User className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">
                  {cliente.nombre} {cliente.apellidos}
                </h1>
                <Insignia estado={cliente.activo ? 'activo' : 'inactivo'} />
              </div>
              <p className="text-sm text-[var(--color-texto-secundario)]">
                {constClientes.detalle.fechaRegistro}: {new Date(cliente.creado_en).toLocaleDateString('es-CO')}
              </p>
            </div>
          </div>
        </div>
        
        <div className="flex shrink-0 items-center gap-3 self-end sm:self-auto">
          <Boton
            variante="secundario"
            icono={Edit}
            onClick={() => navigate(`/clientes/${id}/editar`)}
          >
            {constClientes.acciones.editar}
          </Boton>
        </div>
      </div>

      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-2 sm:p-6">
        <TabsDetalleCliente cliente={cliente} />
      </div>
    </div>
  );
};

export default PaginaDetalleCliente;
