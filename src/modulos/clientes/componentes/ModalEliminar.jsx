import { Modal } from '@/componentes/ui/Modal';
import { Boton } from '@/componentes/ui/Boton';
import { clientes } from '../constantes/clientes';
import { AlertCircle } from '@/tema/vanessa/iconos';

export const ModalEliminar = ({ abierto, alCerrar, alConfirmar, cargando, clienteNombre }) => {
  const cnst = clientes.modalEliminar;
  return (
    <Modal abierto={abierto} alCerrar={alCerrar} titulo={cnst.titulo}>
      <div className="flex flex-col gap-4">
        <p className="text-sm text-[var(--color-texto-secundario)]">
          {cnst.mensaje} <strong className="text-[var(--color-texto-principal)]">{clienteNombre}</strong>
        </p>
        
        <div className="flex items-start gap-3 rounded-xl border border-[var(--color-advertencia)]/30 bg-[var(--color-advertencia)]/10 p-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-advertencia)]" />
          <p className="text-xs text-[var(--color-texto-secundario)]">
            {cnst.advertencia}
          </p>
        </div>

        <div className="mt-4 flex justify-end gap-3">
          <Boton
            variante="secundario"
            onClick={alCerrar}
            disabled={cargando}
          >
            {cnst.botones.cancelar}
          </Boton>
          <Boton
            variante="peligro"
            onClick={alConfirmar}
            cargando={cargando}
          >
            {cargando ? cnst.botones.confirmando : cnst.botones.confirmar}
          </Boton>
        </div>
      </div>
    </Modal>
  );
};

export default ModalEliminar;
