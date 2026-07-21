import { useState, useEffect, useCallback } from 'react';
import { cajaServicio } from '@/modulos/caja/servicios/cajaServicio';
import { TablaFacturas } from '../componentes/TablaFacturas';
import { CampoBusqueda } from '@/componentes/ui/CampoBusqueda';
import { Receipt, TrendingUp, Wallet, RefreshCw } from '@/tema/vanessa/iconos';
import { formatearMoneda } from '../utilidades/generadorRecibo';
import { toast } from 'react-hot-toast';

// Filtros de período predefinidos
const PERIODOS = [
  { valor: 'hoy', etiqueta: 'Hoy' },
  { valor: 'semana', etiqueta: 'Esta semana' },
  { valor: 'mes', etiqueta: 'Este mes' },
  { valor: 'todo', etiqueta: 'Todo' },
];

const calcularRango = (periodo) => {
  const ahora = new Date();
  const inicio = new Date(ahora);

  switch (periodo) {
    case 'hoy':
      inicio.setHours(0, 0, 0, 0);
      return { desde: inicio.toISOString(), hasta: null };
    case 'semana': {
      const dia = ahora.getDay(); // 0=domingo
      inicio.setDate(ahora.getDate() - (dia === 0 ? 6 : dia - 1));
      inicio.setHours(0, 0, 0, 0);
      return { desde: inicio.toISOString(), hasta: null };
    }
    case 'mes':
      inicio.setDate(1);
      inicio.setHours(0, 0, 0, 0);
      return { desde: inicio.toISOString(), hasta: null };
    default:
      return { desde: null, hasta: null };
  }
};

export const PaginaFacturacion = () => {
  const [pagos, setPagos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [periodo, setPeriodo] = useState('mes');
  const [busqueda, setBusqueda] = useState('');

  const cargarPagos = useCallback(async () => {
    setCargando(true);
    try {
      const { desde, hasta } = calcularRango(periodo);
      const data = await cajaServicio.obtenerPagosRecientes({ desde, hasta, limite: 100 });
      setPagos(data);
    } catch (err) {
      console.error('Error cargando pagos:', err);
      toast.error('No se pudieron cargar los comprobantes.');
    } finally {
      setCargando(false);
    }
  }, [periodo]);

  useEffect(() => {
    cargarPagos();
  }, [cargarPagos]);

  // Filtrar por búsqueda de cliente (en el frontend)
  const pagosFiltrados = busqueda.trim()
    ? pagos.filter((p) => {
        const nombre = `${p.clientes?.nombre || ''} ${p.clientes?.apellidos || ''}`.toLowerCase();
        const wapp = p.clientes?.whatsapp || '';
        const q = busqueda.toLowerCase();
        return nombre.includes(q) || wapp.includes(q);
      })
    : pagos;

  // Métricas del período
  const totalCobrado = pagosFiltrados.reduce((acc, p) => acc + (p.monto_total || 0), 0);
  const cantidadRecibos = pagosFiltrados.length;

  return (
    <div className="flex flex-col gap-6 animate-[fadeInPage_0.25s_ease-out]">

      {/* Encabezado */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-texto-principal)] md:text-3xl">
            Facturación
          </h1>
          <p className="mt-1 text-sm text-[var(--color-texto-secundario)]">
            Comprobantes de pago y envío de recibos por WhatsApp
          </p>
        </div>
        <button
          onClick={cargarPagos}
          title="Actualizar"
          className="flex items-center gap-2 rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] px-4 py-2.5 text-sm font-medium text-[var(--color-texto-secundario)] transition-colors hover:bg-[var(--color-fondo-secundario)] hover:text-[var(--color-texto-principal)]"
        >
          <RefreshCw className="h-4 w-4" />
          Actualizar
        </button>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Total cobrado */}
        <div className="flex items-center gap-4 rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10">
            <TrendingUp className="h-6 w-6 text-emerald-500" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">
              Total Cobrado
            </p>
            <p className="text-2xl font-bold text-[var(--color-texto-principal)]">
              {formatearMoneda(totalCobrado)}
            </p>
          </div>
        </div>

        {/* Cantidad de recibos */}
        <div className="flex items-center gap-4 rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-5 shadow-sm">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[var(--color-principal)]/10">
            <Receipt className="h-6 w-6 text-[var(--color-principal)]" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--color-texto-secundario)]">
              Recibos Emitidos
            </p>
            <p className="text-2xl font-bold text-[var(--color-texto-principal)]">
              {cantidadRecibos}
            </p>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-4 sm:flex-row sm:items-center">
        {/* Búsqueda por cliente */}
        <div className="flex-1">
          <CampoBusqueda
            placeholder="Buscar por nombre o WhatsApp del cliente..."
            alBuscar={setBusqueda}
          />
        </div>

        {/* Filtro de período */}
        <div className="flex items-center gap-2 rounded-xl border border-[var(--color-bordes)] bg-[var(--color-fondo-secundario)] p-1">
          {PERIODOS.map((p) => (
            <button
              key={p.valor}
              onClick={() => setPeriodo(p.valor)}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-medium transition-all ${
                periodo === p.valor
                  ? 'bg-[var(--color-principal)] text-white shadow-sm'
                  : 'text-[var(--color-texto-secundario)] hover:text-[var(--color-texto-principal)]'
              }`}
            >
              {p.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {/* Tabla de recibos */}
      <TablaFacturas pagos={pagosFiltrados} cargando={cargando} />

    </div>
  );
};

export default PaginaFacturacion;
