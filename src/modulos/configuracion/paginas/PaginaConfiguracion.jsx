import { useState, useEffect } from 'react';
import { useConfiguracion } from '../ganchos/useConfiguracion';
import { Settings, Building2, Phone, Clock, MapPin, MessageSquare, Save, CheckCircle2, AlertCircle } from '@/tema/vanessa/iconos';
import toast from 'react-hot-toast';

/* ----------------------------------------------------------------
   Campo de texto reutilizable con ícono
   ---------------------------------------------------------------- */
const Campo = ({ label, name, value, onChange, placeholder = '', icono: Icono, type = 'text', hint }) => (
  <div className="flex flex-col gap-1.5">
    <label className="text-sm font-medium text-[var(--color-texto-principal)]">{label}</label>
    <div className="relative">
      {Icono && (
        <Icono className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-texto-secundario)]" />
      )}
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={`w-full rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] py-2.5 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] ${Icono ? 'pl-10 pr-3' : 'px-4'}`}
      />
    </div>
    {hint && <p className="text-xs text-[var(--color-texto-secundario)]">{hint}</p>}
  </div>
);

/* ----------------------------------------------------------------
   Tarjeta de sección reutilizable
   ---------------------------------------------------------------- */
const Seccion = ({ titulo, descripcion, icono: Icono, children }) => (
  <div className="rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] overflow-hidden shadow-sm">
    <div className="flex items-center gap-3 border-b border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-6 py-4">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--color-principal)]/10">
        <Icono className="h-4.5 w-4.5 text-[var(--color-principal)]" />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-[var(--color-texto-principal)]">{titulo}</h2>
        {descripcion && <p className="text-xs text-[var(--color-texto-secundario)] mt-0.5">{descripcion}</p>}
      </div>
    </div>
    <div className="p-6">{children}</div>
  </div>
);

/* ================================================================
   PaginaConfiguracion — Sprint 8
   ================================================================ */
export const PaginaConfiguracion = () => {
  const { configuracion, cargando, guardando, error, cargarConfiguracion, guardarConfiguracion } = useConfiguracion();
  const [form, setForm] = useState({});
  const [guardadoExitoso, setGuardadoExitoso] = useState(false);

  useEffect(() => {
    cargarConfiguracion();
  }, [cargarConfiguracion]);

  useEffect(() => {
    setForm(configuracion);
  }, [configuracion]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (guardadoExitoso) setGuardadoExitoso(false);
  };

  const manejarGuardar = async (e) => {
    e.preventDefault();
    try {
      await guardarConfiguracion(form);
      setGuardadoExitoso(true);
      toast.success('Configuración guardada correctamente');
      setTimeout(() => setGuardadoExitoso(false), 3000);
    } catch {
      toast.error('No se pudo guardar la configuración. Verifica la conexión.');
    }
  };

  if (cargando) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-[var(--color-texto-secundario)]">
        <Settings className="mb-3 h-10 w-10 animate-spin opacity-50" />
        <span className="text-sm">Cargando configuración...</span>
      </div>
    );
  }

  return (
    <form onSubmit={manejarGuardar} className="flex flex-col gap-6 animate-[fadeIn_0.3s_ease-out]">

      {/* Cabecera */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-texto-principal)]">Configuración del Negocio</h1>
          <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
            Personaliza la información de tu spa que aparecerá en comprobantes y mensajes.
          </p>
        </div>
        <button
          type="submit"
          disabled={guardando}
          className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[var(--color-principal)] focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 ${
            guardadoExitoso
              ? 'bg-emerald-500 text-white'
              : 'bg-[var(--color-principal)] text-[var(--color-fondo-principal)] hover:opacity-90 hover:shadow-lg hover:shadow-[var(--color-principal)]/20'
          }`}
        >
          {guardando ? (
            <Settings className="h-4 w-4 animate-spin" />
          ) : guardadoExitoso ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          {guardando ? 'Guardando…' : guardadoExitoso ? '¡Guardado!' : 'Guardar Cambios'}
        </button>
      </div>

      {/* Error global */}
      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3">
          <AlertCircle className="h-5 w-5 shrink-0 text-rose-400" />
          <p className="text-sm text-rose-400">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        {/* Identidad del Negocio */}
        <Seccion
          titulo="Identidad del Negocio"
          descripcion="Información principal que aparece en comprobantes y encabezados."
          icono={Building2}
        >
          <div className="flex flex-col gap-4">
            <Campo
              label="Nombre del Negocio *"
              name="negocio_nombre"
              value={form.negocio_nombre || ''}
              onChange={manejarCambio}
              placeholder="Ej: Vanessa Spa"
              icono={Building2}
            />
            <Campo
              label="Slogan"
              name="negocio_slogan"
              value={form.negocio_slogan || ''}
              onChange={manejarCambio}
              placeholder="Ej: Centro de Estética Premium"
              icono={Building2}
            />
            <Campo
              label="WhatsApp de Contacto"
              name="negocio_whatsapp"
              value={form.negocio_whatsapp || ''}
              onChange={manejarCambio}
              placeholder="Ej: +57 300 000 0000"
              icono={Phone}
              hint="Número principal del negocio que aparecerá en los comprobantes."
            />
          </div>
        </Seccion>

        {/* Ubicación y Horario */}
        <Seccion
          titulo="Ubicación y Horario"
          descripcion="Datos de contacto físico que se mostrarán al cliente."
          icono={MapPin}
        >
          <div className="flex flex-col gap-4">
            <Campo
              label="Dirección"
              name="negocio_direccion"
              value={form.negocio_direccion || ''}
              onChange={manejarCambio}
              placeholder="Ej: Cra 15 #45-20, Bogotá"
              icono={MapPin}
            />
            <Campo
              label="Horario de Atención"
              name="negocio_horario"
              value={form.negocio_horario || ''}
              onChange={manejarCambio}
              placeholder="Ej: Lunes a Sábado: 8:00 AM – 7:00 PM"
              icono={Clock}
              hint="Texto libre que se mostrará en los comprobantes."
            />
          </div>
        </Seccion>

      </div>

      {/* Mensaje de WhatsApp — ancho completo */}
      <Seccion
        titulo="Mensaje de WhatsApp"
        descripcion="Este es el texto que se enviará automáticamente junto con el comprobante al cliente."
        icono={MessageSquare}
      >
        <div className="flex flex-col gap-3">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">
            Texto del Mensaje
          </label>
          <textarea
            name="whatsapp_mensaje"
            value={form.whatsapp_mensaje || ''}
            onChange={manejarCambio}
            rows={5}
            placeholder="Escribe el mensaje que recibirá el cliente..."
            className="w-full resize-none rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-4 py-3 text-sm text-[var(--color-texto-principal)] placeholder-[var(--color-texto-secundario)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)]"
          />
          <div className="flex items-start gap-2 rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-3 py-2.5">
            <span className="mt-0.5 text-[var(--color-principal)]">💡</span>
            <p className="text-xs text-[var(--color-texto-secundario)] leading-relaxed">
              Usa <code className="rounded bg-[var(--color-principal)]/10 px-1 py-0.5 text-[var(--color-principal)]">{'{nombre}'}</code> para que el sistema inserte automáticamente el nombre del cliente en el mensaje.
            </p>
          </div>

          {/* Vista previa */}
          {form.whatsapp_mensaje && (
            <div className="mt-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-texto-secundario)]">Vista previa</p>
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3">
                <p className="text-sm text-[var(--color-texto-principal)] whitespace-pre-wrap leading-relaxed">
                  {(form.whatsapp_mensaje || '').replace('{nombre}', 'María García')}
                </p>
              </div>
            </div>
          )}
        </div>
      </Seccion>

    </form>
  );
};

export default PaginaConfiguracion;
