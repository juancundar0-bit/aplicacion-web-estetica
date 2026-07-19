import { AlertCircle, CheckCircle } from '@/tema/vanessa/iconos';

export const Toast = ({ 
  mensaje, 
  tipo = 'error', 
  visible = false 
}) => {
  if (!visible || !mensaje) return null;

  const config = {
    error: {
      color: 'bg-[var(--color-error)]/10 border-[var(--color-error)]/20 text-[var(--color-error)]',
      Icono: AlertCircle
    },
    exito: {
      color: 'bg-[var(--color-exito)]/10 border-[var(--color-exito)]/20 text-[var(--color-exito)]',
      Icono: CheckCircle
    }
  };

  const { color, Icono } = config[tipo] || config.error;

  return (
    <div className={`mb-6 flex w-full items-center gap-3 rounded-lg border p-4 ${color} animate-[scaleIn_0.2s_ease-out]`}>
      <Icono className="h-5 w-5 shrink-0" />
      <p className="text-sm font-medium">{mensaje}</p>
    </div>
  );
};

export default Toast;
