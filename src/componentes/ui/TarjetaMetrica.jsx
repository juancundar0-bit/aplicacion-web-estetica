import { useEffect, useRef, useState } from 'react';

/**
 * TarjetaMetrica — Tarjeta de métrica principal con contador animado.
 * @param {object} props
 * @param {React.ReactNode} props.icono - Icono de Lucide React.
 * @param {string} props.etiqueta - Texto de la métrica.
 * @param {number} props.valor - Valor numérico.
 * @param {boolean} [props.esMoneda=false] - Si el valor debe formatearse como moneda.
 * @param {string} [props.simboloMoneda='$'] - Símbolo de moneda.
 * @param {string} [props.colorIcono] - Clase extra para color del icono.
 */
export const TarjetaMetrica = ({
  icono: Icono,
  etiqueta,
  valor,
  esMoneda = false,
  simboloMoneda = '$',
  colorIcono = 'text-[var(--color-principal)]',
}) => {
  const [valorAnimado, setValorAnimado] = useState(0);
  const refTarjeta = useRef(null);
  const animado = useRef(false);

  useEffect(() => {
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting && !animado.current) {
          animado.current = true;
          animarContador(0, valor, 800);
        }
      },
      { threshold: 0.3 }
    );

    if (refTarjeta.current) observador.observe(refTarjeta.current);
    return () => observador.disconnect();
  }, [valor]);

  const animarContador = (inicio, fin, duracion) => {
    const tiempoInicio = performance.now();
    const animar = (tiempoActual) => {
      const progreso = Math.min((tiempoActual - tiempoInicio) / duracion, 1);
      // Easing: ease-out cubic
      const valorEased = 1 - Math.pow(1 - progreso, 3);
      setValorAnimado(Math.floor(inicio + (fin - inicio) * valorEased));
      if (progreso < 1) requestAnimationFrame(animar);
    };
    requestAnimationFrame(animar);
  };

  const formatearValor = (v) => {
    if (esMoneda) {
      return `${simboloMoneda}${v.toLocaleString('es-CO')}`;
    }
    return v.toLocaleString('es-CO');
  };

  return (
    <div
      ref={refTarjeta}
      className="group relative overflow-hidden rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 transition-all duration-[var(--transicion-suave)] hover:-translate-y-1 hover:border-[var(--color-principal)]/30 hover:shadow-lg hover:shadow-[var(--color-principal)]/5 animate-[scaleIn_0.3s_ease-out_forwards]"
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium tracking-wide text-[var(--color-texto-secundario)] uppercase">
            {etiqueta}
          </span>
          <span className="text-2xl font-bold text-[var(--color-texto-principal)] tabular-nums">
            {formatearValor(valorAnimado)}
          </span>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] ${colorIcono} transition-colors duration-[var(--transicion-suave)] group-hover:border-[var(--color-principal)]/30 group-hover:bg-[var(--color-principal)]/10`}>
          {Icono}
        </div>
      </div>

      {/* Línea decorativa inferior */}
      <div className="absolute bottom-0 left-0 h-[2px] w-0 bg-gradient-to-r from-[var(--color-principal)] to-[var(--color-principal-claro)] transition-all duration-500 group-hover:w-full" />
    </div>
  );
};

export default TarjetaMetrica;
