import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';
import { dashboard } from '@/constantes/dashboard';
import { obtenerDashboard } from '@/servicios/dashboard/obtenerDashboard';
import {
  Users, CalendarDays, DollarSign, Banknote,
  UserPlus, Plus, Settings, Loader,
} from '@/tema/vanessa/iconos';

// Componentes reutilizables
import { EncabezadoDashboard } from '@/componentes/ui/EncabezadoDashboard';
import { TarjetaMetrica } from '@/componentes/ui/TarjetaMetrica';
import { TarjetaResumen } from '@/componentes/ui/TarjetaResumen';
import { GraficoLinea } from '@/componentes/ui/GraficoLinea';
import { ListaActividad } from '@/componentes/ui/ListaActividad';
import { AccionRapida } from '@/componentes/ui/AccionRapida';

// Componente específico del módulo
import { TablaProximasCitas } from '../componentes/TablaProximasCitas';

export const PaginaDashboard = () => {
  const { usuario } = usarAutenticacion();
  const navigate = useNavigate();
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  const nombreUsuario = usuario?.user_metadata?.nombre_completo || usuario?.email || 'Administrador';

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const resultado = await obtenerDashboard();
        setDatos(resultado);
      } catch (error) {
        console.error('Error al cargar datos del dashboard:', error);
      } finally {
        setCargando(false);
      }
    };
    cargarDatos();
  }, []);

  if (cargando) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader className="h-8 w-8 animate-spin text-[var(--color-principal)]" />
      </div>
    );
  }

  if (!datos) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-3">
        <p className="text-[var(--color-texto-secundario)]">No se pudieron cargar los datos del Dashboard.</p>
      </div>
    );
  }

  const { metricas, agendaHoy, actividadReciente, ingresosUltimos7Dias } = datos;

  return (
    <div className="flex flex-col gap-6">
      {/* Encabezado */}
      <EncabezadoDashboard
        titulo={dashboard.titulo}
        subtitulo={dashboard.subtitulo}
        nombreUsuario={nombreUsuario}
      />

      {/* Tarjetas de métricas */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TarjetaMetrica
          icono={<Users className="h-5 w-5" />}
          etiqueta={dashboard.metricas.clientesRegistrados}
          valor={metricas.clientesRegistrados}
        />
        <TarjetaMetrica
          icono={<CalendarDays className="h-5 w-5" />}
          etiqueta={dashboard.metricas.citasHoy}
          valor={metricas.citasHoy}
        />
        <TarjetaMetrica
          icono={<DollarSign className="h-5 w-5" />}
          etiqueta={dashboard.metricas.ingresosDelDia}
          valor={metricas.ingresosDelDia}
          esMoneda
        />
        <TarjetaMetrica
          icono={<Banknote className="h-5 w-5" />}
          etiqueta={dashboard.metricas.dineroEnCaja}
          valor={metricas.dineroEnCaja}
          esMoneda
        />
      </div>

      {/* Gráfico + Acciones rápidas */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Gráfico */}
        <TarjetaResumen
          titulo={dashboard.grafico.titulo}
          className="xl:col-span-2"
        >
          <GraficoLinea
            datos={ingresosUltimos7Dias}
            claveX="dia"
            claveY="ingresos"
          />
        </TarjetaResumen>

        {/* Acciones rápidas */}
        <TarjetaResumen titulo={dashboard.acciones.titulo}>
          <div className="grid grid-cols-2 gap-3">
            <AccionRapida
              icono={<UserPlus className="h-5 w-5" />}
              etiqueta={dashboard.acciones.nuevoCliente}
              onClick={() => navigate('/clientes')}
            />
            <AccionRapida
              icono={<Plus className="h-5 w-5" />}
              etiqueta={dashboard.acciones.nuevaCita}
              onClick={() => navigate('/agenda')}
            />
            <AccionRapida
              icono={<DollarSign className="h-5 w-5" />}
              etiqueta={dashboard.acciones.registrarIngreso}
              onClick={() => navigate('/caja')}
            />
            <AccionRapida
              icono={<Settings className="h-5 w-5" />}
              etiqueta={dashboard.acciones.configuracion}
              onClick={() => navigate('/configuracion')}
            />
          </div>
        </TarjetaResumen>
      </div>

      {/* Agenda del día + Actividad reciente */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Agenda */}
        <TarjetaResumen
          titulo={dashboard.agenda.titulo}
          subtitulo={dashboard.agenda.subtitulo}
        >
          <TablaProximasCitas citas={agendaHoy} />
        </TarjetaResumen>

        {/* Actividad reciente */}
        <TarjetaResumen
          titulo={dashboard.actividad.titulo}
          subtitulo={dashboard.actividad.subtitulo}
        >
          <ListaActividad
            actividades={actividadReciente}
            textoVacio={dashboard.actividad.sinActividad}
          />
        </TarjetaResumen>
      </div>
    </div>
  );
};

export default PaginaDashboard;
