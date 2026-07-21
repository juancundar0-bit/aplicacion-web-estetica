import { useState, useEffect } from 'react';
import { Modal } from '@/componentes/ui/Modal';
import { Input } from '@/componentes/ui/Input';
import { Boton } from '@/componentes/ui/Boton';
import { AlertCircle, Timer, Tag } from '@/tema/vanessa/iconos';
import { serviciosConst } from '../constantes/servicios';
import { validarFormularioServicio } from '../validaciones/servicios';

const DATOS_INICIALES = {
  nombre: '',
  descripcion: '',
  duracion_minutos: '60',
  precio_base: '',
};

/**
 * Modal para crear y editar servicios del catálogo.
 */
export const ModalServicio = ({
  abierto,
  servicio = null,       // null = crear, objeto = editar
  alGuardar,
  alEliminar,
  alCerrar,
  cargando = false,
  errorGlobal = null,
}) => {
  const [datos, setDatos] = useState(DATOS_INICIALES);
  const [errores, setErrores] = useState({});

  const modoEditar = Boolean(servicio);
  const constForm = serviciosConst.formulario;

  // Rellenar datos al editar
  useEffect(() => {
    if (servicio) {
      setDatos({
        nombre: servicio.nombre || '',
        descripcion: servicio.descripcion || '',
        duracion_minutos: servicio.duracion_minutos?.toString() || '60',
        precio_base: servicio.precio_base?.toString() || '',
      });
    } else {
      setDatos(DATOS_INICIALES);
    }
    setErrores({});
  }, [servicio, abierto]);

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setDatos(prev => ({ ...prev, [name]: value }));
    if (errores[name]) {
      setErrores(prev => ({ ...prev, [name]: null }));
    }
  };

  const manejarEnvio = (e) => {
    e.preventDefault();
    const nuevosErrores = validarFormularioServicio(datos);
    if (Object.keys(nuevosErrores).length > 0) {
      setErrores(nuevosErrores);
      return;
    }
    alGuardar(datos);
  };

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={modoEditar ? constForm.tituloEditar : constForm.tituloCrear}
      maxWidth="max-w-lg"
    >
      <form onSubmit={manejarEnvio} className="flex flex-col gap-5">
        {/* Error global */}
        {errorGlobal && (
          <div className="flex items-center gap-3 rounded-xl border border-[var(--color-error)]/30 bg-[var(--color-error)]/10 p-4 text-sm text-[var(--color-error)]">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <p>{errorGlobal}</p>
          </div>
        )}

        {/* Nombre */}
        <Input
          id="nombre-servicio"
          label={constForm.campos.nombre}
          name="nombre"
          placeholder={constForm.placeholders.nombre}
          value={datos.nombre}
          onChange={manejarCambio}
          error={errores.nombre}
          disabled={cargando}
          autoFocus
        />

        {/* Descripción */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">
            {constForm.campos.descripcion}
          </label>
          <textarea
            name="descripcion"
            placeholder={constForm.placeholders.descripcion}
            value={datos.descripcion}
            onChange={manejarCambio}
            disabled={cargando}
            rows={3}
            className="w-full resize-none rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-4 py-2.5 text-sm text-[var(--color-texto-principal)] placeholder:text-[var(--color-texto-secundario)]/50 transition-all hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] disabled:cursor-not-allowed disabled:opacity-60"
          />
        </div>

        {/* Duración y Precio en fila */}
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">
              {constForm.campos.duracion_minutos}
            </label>
            <div className="relative flex items-center">
              <Timer className="absolute left-3 h-4 w-4 text-[var(--color-texto-secundario)]" />
              <input
                name="duracion_minutos"
                type="number"
                min="1"
                max="480"
                placeholder={constForm.placeholders.duracion_minutos}
                value={datos.duracion_minutos}
                onChange={manejarCambio}
                disabled={cargando}
                className={`w-full rounded-lg border bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-texto-principal)] placeholder:text-[var(--color-texto-secundario)]/50 transition-all hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] disabled:cursor-not-allowed disabled:opacity-60 ${
                  errores.duracion_minutos ? 'border-[var(--color-error)]' : 'border-[var(--color-bordes)]'
                }`}
              />
            </div>
            {errores.duracion_minutos && (
              <p className="text-xs text-[var(--color-error)]">{errores.duracion_minutos}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-[var(--color-texto-principal)]">
              {constForm.campos.precio_base}
            </label>
            <div className="relative flex items-center">
              <Tag className="absolute left-3 h-4 w-4 text-[var(--color-texto-secundario)]" />
              <input
                name="precio_base"
                type="number"
                min="0"
                step="100"
                placeholder={constForm.placeholders.precio_base}
                value={datos.precio_base}
                onChange={manejarCambio}
                disabled={cargando}
                className={`w-full rounded-lg border bg-[var(--color-fondo-secundario)] py-2.5 pl-10 pr-4 text-sm text-[var(--color-texto-principal)] placeholder:text-[var(--color-texto-secundario)]/50 transition-all hover:border-[var(--color-principal-claro)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] disabled:cursor-not-allowed disabled:opacity-60 ${
                  errores.precio_base ? 'border-[var(--color-error)]' : 'border-[var(--color-bordes)]'
                }`}
              />
            </div>
            {errores.precio_base && (
              <p className="text-xs text-[var(--color-error)]">{errores.precio_base}</p>
            )}
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center border-t border-[var(--color-bordes)] pt-4">
          {/* Botón Eliminar a la izquierda si está en modo editar */}
          {modoEditar && (
            <button
              type="button"
              onClick={() => alEliminar(servicio.id)}
              disabled={cargando}
              className="mr-auto rounded-lg px-4 py-2.5 text-sm font-medium text-rose-500 transition-colors hover:bg-rose-500/10 hover:text-rose-600 disabled:opacity-50"
            >
              Eliminar
            </button>
          )}

          <div className={`flex gap-3 ${!modoEditar ? 'ml-auto' : ''}`}>
            <Boton
              type="button"
              variante="secundario"
              onClick={alCerrar}
              disabled={cargando}
            >
              {constForm.botones.cancelar}
            </Boton>
            <Boton
              type="submit"
              variante="primario"
              disabled={cargando}
            >
              {cargando ? constForm.botones.guardando : constForm.botones.guardar}
            </Boton>
          </div>
        </div>
      </form>
    </Modal>
  );
};
