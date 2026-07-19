import { useState, useEffect } from 'react';

/**
 * EncabezadoDashboard — Encabezado de bienvenida con nombre, fecha y hora en vivo.
 * @param {object} props
 * @param {string} props.titulo - Título principal.
 * @param {string} props.subtitulo - Subtítulo (ej: "Bienvenido nuevamente").
 * @param {string} props.nombreUsuario - Nombre del administrador.
 */
export const EncabezadoDashboard = ({ titulo, subtitulo, nombreUsuario }) => {
  const [ahora, setAhora] = useState(new Date());

  useEffect(() => {
    const intervalo = setInterval(() => setAhora(new Date()), 1000);
    return () => clearInterval(intervalo);
  }, []);

  const opcionesFecha = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
  const fechaFormateada = ahora.toLocaleDateString('es-CO', opcionesFecha);
  const horaFormateada = ahora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  // Capitalizar primera letra del día
  const fechaCapitalizada = fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);

  return (
    <div className="flex flex-col gap-1 animate-[fadeIn_0.3s_ease-out_forwards]">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <h1 className="text-2xl font-bold text-[var(--color-texto-principal)] md:text-3xl">
          {titulo}
        </h1>
      </div>
      <p className="text-sm text-[var(--color-texto-secundario)]">
        {subtitulo}, <span className="font-medium text-[var(--color-principal)]">{nombreUsuario}</span>
      </p>
      <p className="mt-1 flex items-center gap-2 text-xs text-[var(--color-texto-secundario)]">
        <span>{fechaCapitalizada}</span>
        <span className="text-[var(--color-bordes)]">•</span>
        <span className="tabular-nums font-medium text-[var(--color-texto-principal)]">{horaFormateada}</span>
      </p>
    </div>
  );
};

export default EncabezadoDashboard;
