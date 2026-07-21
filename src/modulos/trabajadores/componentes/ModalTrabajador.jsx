import { useState, useEffect } from 'react';
import { Boton } from '@/componentes/ui/Boton';
import { Modal } from '@/componentes/ui/Modal';
import { Input } from '@/componentes/ui/Input';

export const ModalTrabajador = ({ abierto, alCerrar, trabajador, alGuardar }) => {
  const [formData, setFormData] = useState({
    nombre_completo: '',
    telefono: '',
    cargo: '',
    fecha_ingreso: '',
    observaciones: ''
  });

  useEffect(() => {
    if (trabajador) {
      setFormData({
        nombre_completo: trabajador.nombre_completo || '',
        telefono: trabajador.telefono || '',
        cargo: trabajador.cargo || '',
        fecha_ingreso: trabajador.fecha_ingreso || '',
        observaciones: trabajador.observaciones || ''
      });
    } else {
      setFormData({
        nombre_completo: '',
        telefono: '',
        cargo: '',
        fecha_ingreso: new Date().toISOString().split('T')[0],
        observaciones: ''
      });
    }
  }, [trabajador, abierto]);

  if (!abierto) return null;

  const manejarEnvio = (e) => {
    e.preventDefault();
    alGuardar(formData);
  };

  return (
    <Modal
      abierto={abierto}
      alCerrar={alCerrar}
      titulo={trabajador ? 'Editar Trabajador' : 'Nuevo Trabajador'}
      maxWidth="max-w-md"
    >
      <form onSubmit={manejarEnvio} className="flex flex-col gap-4">
        <Input
          id="nombre_completo"
          label="Nombre Completo"
          name="nombre_completo"
          required
          value={formData.nombre_completo}
          onChange={(e) => setFormData({ ...formData, nombre_completo: e.target.value })}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            id="telefono"
            label="Teléfono"
            name="telefono"
            type="tel"
            value={formData.telefono}
            onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
          />
          <Input
            id="fecha_ingreso"
            label="Fecha de Ingreso"
            name="fecha_ingreso"
            type="date"
            value={formData.fecha_ingreso}
            onChange={(e) => setFormData({ ...formData, fecha_ingreso: e.target.value })}
          />
        </div>

        <Input
          id="cargo"
          label="Cargo / Especialidad"
          name="cargo"
          placeholder="Ej: Esteticista, Recepcionista..."
          value={formData.cargo}
          onChange={(e) => setFormData({ ...formData, cargo: e.target.value })}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-[var(--color-texto-principal)]">
            Observaciones
          </label>
          <textarea
            rows="3"
            value={formData.observaciones}
            onChange={(e) => setFormData({ ...formData, observaciones: e.target.value })}
            className="w-full rounded-lg border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] px-4 py-2.5 text-sm text-[var(--color-texto-principal)] focus:border-[var(--color-principal)] focus:outline-none focus:ring-1 focus:ring-[var(--color-principal)] resize-none"
          />
        </div>

        <div className="mt-2 flex justify-end gap-3 pt-4 border-t border-[var(--color-bordes)]">
          <Boton type="button" variante="secundario" onClick={alCerrar}>
            Cancelar
          </Boton>
          <Boton type="submit" variante="primario">
            Guardar
          </Boton>
        </div>
      </form>
    </Modal>
  );
};
