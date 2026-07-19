import { MessageSquare } from '@/tema/vanessa/iconos';

export const PaginaFacturacion = () => {
  return (
    <section className="flex flex-col items-center justify-center py-20 text-center animate-[fadeIn_0.3s_ease-out]">
      <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)]">
        <MessageSquare className="h-10 w-10 text-[var(--color-principal)]" />
      </div>
      <h2 className="mb-3 text-2xl font-semibold text-[var(--color-texto-principal)]">Facturación</h2>
      <p className="max-w-sm text-[var(--color-texto-secundario)]">
        La facturación por WhatsApp estará disponible próximamente.
      </p>
      <span className="mt-6 inline-block rounded-full border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-4 py-1.5 text-xs font-medium text-[var(--color-principal)]">
        Módulo en construcción
      </span>
    </section>
  );
};

export default PaginaFacturacion;
