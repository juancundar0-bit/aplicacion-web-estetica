import { useState, useEffect } from 'react';
import { Input } from '@/componentes/ui/Input';
import { Boton } from '@/componentes/ui/Boton';
import { Select } from '@/componentes/ui/Select';
import { clientes } from '../constantes/clientes';
import { validarFormularioCliente } from '../validaciones/clientes';
import { AlertCircle } from '@/tema/vanessa/iconos';

// Campo de teléfono simple con prefijo de bandera, sin dependencias externas
const CampoTelefono = ({ label, name, value, onChange, error, disabled }) => {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--color-texto-principal)]">
          {label}
        </label>
      )}
      <div className={`flex rounded-xl border overflow-hidden transition-colors ${
        error
          ? 'border-[var(--color-error)] focus-within:ring-1 focus-within:ring-[var(--color-error)]'
          : 'border-[var(--color-bordes)] focus-within:border-[var(--color-principal)] focus-within:ring-1 focus-within:ring-[var(--color-principal)]'
      }`}>
        <span className="flex items-center gap-1.5 border-r border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-3 text-sm text-[var(--color-texto-secundario)] select-none whitespace-nowrap">
          🇨🇴 +57
        </span>
        <input
          type="tel"
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder="300 123 4567"
          className="flex-1 min-w-0 bg-[var(--color-fondo-secundario)] px-3 py-2.5 text-sm text-[var(--color-texto-principal)] outline-none placeholder:text-[var(--color-texto-secundario)]/50 disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
      {error && (
        <span className="text-xs font-medium text-[var(--color-error)] animate-[fadeIn_0.2s_ease-in-out]">
          {error}
        </span>
      )}
    </div>
  );
};

export const FormularioCliente = ({ modo: _modo = 'crear', datosIniciales = null, alGuardar, alCancelar, cargando = false, errorGlobal = null }) => {
  const [datos, setDatos] = useState({
    nombre: '',
    apellidos: '',
    whatsapp: '',
    telefono_secundario: '',
    sexo: '',
    fecha_nacimiento: '',
    direccion: '',
    notas: ''
  });

  const [errores, setErrores] = useState({});

  useEffect(() => {
    if (datosIniciales) {
      setDatos({
        nombre: datosIniciales.nombre || '',
        apellidos: datosIniciales.apellidos || '',
        whatsapp: datosIniciales.whatsapp || '',
        telefono_secundario: datosIniciales.telefono_secundario || '',
        sexo: datosIniciales.sexo || '',
        fecha_nacimiento: datosIniciales.fecha_nacimiento
          ? datosIniciales.fecha_nacimiento.split('T')[0]
          : '',
        direccion: datosIniciales.direccion || '',
        notas: datosIniciales.notas || ''
      });
    }
  }, [datosIniciales]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatos(prev => ({ ...prev, [name]: value }));
    if (errores[name]) {
      setErrores(prev => ({ ...prev, [name]: null }));
    }
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    const nuevosErrores = validarFormularioCliente(datos);
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }
    alGuardar(datos);
  };

  const constForm = clientes.formulario;

  return (
    <form onSubmit={manejarEnvio} className="flex flex-col gap-6">
      {errorGlobal && (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 p-4 text-sm text-[var(--color-error)]">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p>{errorGlobal}</p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Input
          label={constForm.campos.nombre}
          name="nombre"
          placeholder={constForm.placeholders.nombre}
          value={datos.nombre}
          onChange={manejarCambio}
          error={errores.nombre}
          disabled={cargando}
        />
        <Input
          label={constForm.campos.apellidos}
          name="apellidos"
          placeholder={constForm.placeholders.apellidos}
          value={datos.apellidos}
          onChange={manejarCambio}
          disabled={cargando}
        />
        <CampoTelefono
          label={constForm.campos.whatsapp}
          name="whatsapp"
          value={datos.whatsapp}
          onChange={manejarCambio}
          error={errores.whatsapp}
          disabled={cargando}
        />
        <CampoTelefono
          label={constForm.campos.telefono_secundario}
          name="telefono_secundario"
          value={datos.telefono_secundario}
          onChange={manejarCambio}
          disabled={cargando}
        />
        <Select
          label={constForm.campos.sexo}
          name="sexo"
          value={datos.sexo}
          onChange={manejarCambio}
          opciones={[
            { valor: '', etiqueta: 'Selecciona una opción' },
            ...constForm.opcionesSexo
          ]}
          disabled={cargando}
        />
        <Input
          label={constForm.campos.fecha_nacimiento}
          name="fecha_nacimiento"
          tipo="date"
          value={datos.fecha_nacimiento}
          onChange={manejarCambio}
          error={errores.fecha_nacimiento}
          disabled={cargando}
        />
        <div className="md:col-span-2">
          <Input
            label={constForm.campos.direccion}
            name="direccion"
            placeholder={constForm.placeholders.direccion}
            value={datos.direccion}
            onChange={manejarCambio}
            disabled={cargando}
          />
        </div>
        <div className="md:col-span-2">
          <label className="mb-2 block text-sm font-medium text-[var(--color-texto-principal)]">
            {constForm.campos.notas}
          </label>
          <textarea
            name="notas"
            placeholder={constForm.placeholders.notas}
            value={datos.notas}
            onChange={manejarCambio}
            disabled={cargando}
            rows={4}
            className="w-full rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-4 py-2.5 text-sm text-[var(--color-texto-principal)] transition-colors focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] disabled:opacity-60"
          />
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-[var(--color-bordes)] pt-6">
        <Boton
          type="button"
          variante="secundario"
          onClick={alCancelar}
          disabled={cargando}
        >
          {constForm.botones.cancelar}
        </Boton>
        <Boton
          type="submit"
          variante="principal"
          cargando={cargando}
        >
          {cargando ? constForm.botones.guardando : constForm.botones.guardar}
        </Boton>
      </div>
    </form>
  );
};

export default FormularioCliente;
