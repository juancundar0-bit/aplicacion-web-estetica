import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

/**
 * GraficoLinea — Gráfico de línea reutilizable con Recharts.
 * @param {object} props
 * @param {Array} props.datos - Array de objetos con los datos.
 * @param {string} props.claveX - Key para el eje X.
 * @param {string} props.claveY - Key para el eje Y.
 * @param {string} [props.colorLinea] - Color CSS de la línea.
 * @param {number} [props.alto=280] - Alto del gráfico en px.
 */
export const GraficoLinea = ({
  datos,
  claveX,
  claveY,
  colorLinea = '#D89A9A',
  alto = 280,
}) => {
  const formatearTooltip = (valor) => {
    return [`$${valor.toLocaleString('es-CO')}`, 'Ingresos'];
  };

  return (
    <div style={{ width: '100%', height: alto }}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={datos} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid
            strokeDasharray="3 3"
            stroke="var(--color-bordes)"
            vertical={false}
          />
          <XAxis
            dataKey={claveX}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--color-texto-secundario)', fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--color-texto-secundario)', fontSize: 12 }}
            tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
          />
          <Tooltip
            formatter={formatearTooltip}
            contentStyle={{
              backgroundColor: 'var(--color-tarjetas)',
              border: '1px solid var(--color-bordes)',
              borderRadius: '12px',
              color: 'var(--color-texto-principal)',
              fontSize: '13px',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
            }}
            labelStyle={{ color: 'var(--color-texto-secundario)' }}
            cursor={{ stroke: 'var(--color-principal)', strokeWidth: 1, strokeDasharray: '4 4' }}
          />
          <Line
            type="monotone"
            dataKey={claveY}
            stroke={colorLinea}
            strokeWidth={2.5}
            dot={{
              fill: 'var(--color-tarjetas)',
              stroke: colorLinea,
              strokeWidth: 2,
              r: 4,
            }}
            activeDot={{
              fill: colorLinea,
              stroke: 'var(--color-tarjetas)',
              strokeWidth: 2,
              r: 6,
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default GraficoLinea;
