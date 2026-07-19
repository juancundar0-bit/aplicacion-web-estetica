import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { usarClientes } from '../ganchos/usarClientes';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';
import { clientes as constClientes } from '../constantes/clientes';
import { FormularioCliente } from '../componentes/FormularioCliente';
import { ArrowLeft } from '@/tema/vanessa/iconos';
import { toast } from 'react-hot-toast';

export const PaginaNuevoCliente = () => {
  const navigate = useNavigate();
  const { usuario } = usarAutenticacion();
  const { crearCliente, crearClienteForzado, cargando, error, limpiarError } = usarClientes();
  const [datosPendientes, setDatosPendientes] = useState(null);

  const manejarGuardar = async (datos) => {
    try {
      if (datosPendientes) {
        await crearClienteForzado(datosPendientes, usuario.id);
      } else {
        await crearCliente(datos, usuario.id);
      }
      toast.success(constClientes.mensajes.creadoExito);
      navigate('/clientes');
    } catch (err) {
      if (err.message === 'WHATSAPP_DUPLICADO') {
        toast.error(constClientes.formulario.mensajesValidacion.whatsappDuplicado, { duration: 5000 });
        setDatosPendientes(datos);
      }
    }
  };

  return (
    <div className="mx-auto max-w-3xl animate-[fadeInPage_0.25s_ease-out]">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => navigate('/clientes')}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">
          {constClientes.formulario.tituloCrear}
        </h1>
      </div>

      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-6">
        <FormularioCliente
          modo="crear"
          alGuardar={manejarGuardar}
          alCancelar={() => navigate('/clientes')}
          cargando={cargando}
          errorGlobal={error}
        />
        {datosPendientes && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => manejarGuardar(datosPendientes)}
              className="text-sm font-medium text-[var(--color-advertencia)] underline hover:text-opacity-80"
            >
              Forzar creación con WhatsApp duplicado
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaginaNuevoCliente;
