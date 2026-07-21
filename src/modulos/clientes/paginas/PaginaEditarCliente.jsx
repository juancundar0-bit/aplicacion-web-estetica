import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useClientes } from '../ganchos/useClientes';
import { clientes as constClientes } from '../constantes/clientes';
import { FormularioCliente } from '../componentes/FormularioCliente';
import { ArrowLeft, Loader } from '@/tema/vanessa/iconos';
import { toast } from 'react-hot-toast';

export const PaginaEditarCliente = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { obtenerDetalle, actualizarCliente, actualizarClienteForzado, cargando } = useClientes();
  const [cliente, setCliente] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [datosPendientes, setDatosPendientes] = useState(null);
  // Ref para evitar que la carga se dispare más de una vez por id
  const cargadoRef = useRef(false);

  useEffect(() => {
    // Solo ejecutar si el id cambió (nuevo montaje)
    cargadoRef.current = false;
  }, [id]);

  useEffect(() => {
    if (cargadoRef.current) return;
    cargadoRef.current = true;

    const cargarDetalle = async () => {
      try {
        const datos = await obtenerDetalle(id);
        setCliente(datos);
      } catch {
        toast.error(constClientes.mensajes.errorCarga);
        navigate('/clientes');
      }
    };
    cargarDetalle();
  }, [id, obtenerDetalle, navigate]);

  const manejarGuardar = async (datosActualizados, forzar = false) => {
    setGuardando(true);
    try {
      if (forzar && datosPendientes) {
        await actualizarClienteForzado(id, datosPendientes);
      } else {
        await actualizarCliente(id, datosActualizados);
      }
      setDatosPendientes(null);
      toast.success(constClientes.mensajes.actualizadoExito);
      navigate(`/clientes/${id}`);
    } catch (err) {
      if (err.message === 'WHATSAPP_DUPLICADO') {
        toast.error(constClientes.formulario.mensajesValidacion.whatsappDuplicado, { duration: 5000 });
        setDatosPendientes(datosActualizados);
      }
    } finally {
      setGuardando(false);
    }
  };

  if (cargando && !cliente) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-[var(--color-principal)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl animate-[fadeInPage_0.25s_ease-out]">
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => navigate(`/clientes/${id}`)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">
          {constClientes.formulario.tituloEditar}
        </h1>
      </div>

      <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-6">
        {cliente && (
          <FormularioCliente
            modo="editar"
            datosIniciales={cliente}
            alGuardar={manejarGuardar}
            alCancelar={() => navigate(`/clientes/${id}`)}
            cargando={guardando}
          />
        )}
        {datosPendientes && (
          <div className="mt-4 flex justify-end">
            <button
              type="button"
              onClick={() => manejarGuardar(datosPendientes, true)}
              className="text-sm font-medium text-[var(--color-advertencia)] underline hover:text-opacity-80 transition-colors"
            >
              Forzar actualización con WhatsApp duplicado
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaginaEditarCliente;
