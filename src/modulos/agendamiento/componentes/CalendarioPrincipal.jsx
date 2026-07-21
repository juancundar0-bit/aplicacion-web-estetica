import { useRef, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import listPlugin from '@fullcalendar/list';

/* -----------------------------------------------------------------
   Mapeo de estado → color del evento en el calendario
   ----------------------------------------------------------------- */
const COLOR_ESTADO = {
  pendiente:  { bg: '#F5A623', border: '#d4881e', text: '#0A0A0A' },
  confirmada: { bg: '#3B82F6', border: '#2563EB', text: '#ffffff' },
  completada: { bg: '#34C759', border: '#28a045', text: '#0A0A0A' },
  cancelada:  { bg: '#FF4D4F', border: '#d63638', text: '#ffffff' },
  ausente:    { bg: '#6B7280', border: '#4B5563', text: '#ffffff' },
};

/**
 * Convierte las citas de Supabase al formato de FullCalendar.
 */
export const citasAEventos = (citas) =>
  (citas || []).map((cita) => {
    const colores = COLOR_ESTADO[cita.estado] || COLOR_ESTADO.pendiente;
    const nombre = cita.clientes
      ? `${cita.clientes.nombre} ${cita.clientes.apellidos || ''}`.trim()
      : 'Sin cliente';

    return {
      id: cita.id,
      title: nombre,
      start: `${cita.fecha}T${cita.hora_inicio}`,
      end: `${cita.fecha}T${cita.hora_fin}`,
      backgroundColor: colores.bg,
      borderColor: colores.border,
      textColor: colores.text,
      extendedProps: { ...cita },
    };
  });

/**
 * CalendarioPrincipal — Contenedor principal de FullCalendar.
 */
export const CalendarioPrincipal = ({ citas = [], onClickCita, onClickFecha }) => {
  const calRef = useRef(null);

  /* ---- Inyectar estilos dark theme ---- */
  useEffect(() => {
    const id = 'fc-custom-styles';
    if (document.getElementById(id)) return;

    const style = document.createElement('style');
    style.id = id;
    style.textContent = `
      .fc { font-family: 'Poppins', sans-serif; color: #F8F8F8; }
      .fc .fc-toolbar { flex-wrap: wrap; gap: 8px; }
      .fc .fc-toolbar-title { font-size: 1.1rem; font-weight: 600; color: #F8F8F8; }
      .fc .fc-button {
        background: #1D1D1D !important;
        border: 1px solid #2B2B2B !important;
        color: #F8F8F8 !important;
        font-size: 0.8rem !important;
        font-weight: 500 !important;
        border-radius: 8px !important;
        padding: 5px 12px !important;
        transition: background 0.2s, border-color 0.2s !important;
        box-shadow: none !important;
      }
      .fc .fc-button:hover {
        background: #2B2B2B !important;
        border-color: #D89A9A !important;
      }
      .fc .fc-button-primary:not(:disabled).fc-button-active,
      .fc .fc-button-primary:not(:disabled):active {
        background: #D89A9A !important;
        border-color: #C98686 !important;
        color: #0A0A0A !important;
      }
      .fc .fc-button-group > .fc-button { border-radius: 0 !important; }
      .fc .fc-button-group > .fc-button:first-child { border-radius: 8px 0 0 8px !important; }
      .fc .fc-button-group > .fc-button:last-child  { border-radius: 0 8px 8px 0 !important; }
      .fc .fc-col-header-cell { background: #151515; border-color: #2B2B2B !important; padding: 8px 0; }
      .fc .fc-col-header-cell-cushion { color: #B5B5B5; font-size: 0.75rem; font-weight: 500; text-transform: uppercase; letter-spacing: 0.05em; text-decoration: none !important; }
      .fc .fc-daygrid-day { border-color: #2B2B2B !important; }
      .fc .fc-daygrid-day:hover td { background: #1D1D1D; }
      .fc .fc-daygrid-day.fc-day-today { background: rgba(216,154,154,0.06) !important; }
      .fc .fc-daygrid-day-number { color: #B5B5B5; font-size: 0.8rem; padding: 6px 8px; text-decoration: none !important; }
      .fc .fc-day-today .fc-daygrid-day-number { color: #D89A9A; font-weight: 700; }
      .fc td, .fc th { border-color: #2B2B2B !important; }
      .fc-event { border-radius: 6px !important; padding: 2px 5px !important; font-size: 0.75rem !important; font-weight: 500 !important; cursor: pointer !important; transition: filter 0.15s !important; }
      .fc-event:hover { filter: brightness(1.1); }
      .fc-list-event:hover td { background: #1D1D1D !important; }
      .fc-list-event-title a { color: #F8F8F8 !important; text-decoration: none; }
      .fc-list-day-cushion { background: #151515 !important; }
      .fc-list-day-text, .fc-list-day-side-text { color: #D89A9A !important; text-decoration: none !important; }
      .fc-daygrid-more-link { color: #D89A9A !important; font-size: 0.72rem; }
      .fc-timegrid-slot { border-color: #2B2B2B !important; }
      .fc-timegrid-slot-label { color: #B5B5B5; font-size: 0.72rem; }
      .fc-timegrid-now-indicator-line { border-color: #D89A9A; }
      .fc-scrollgrid { border-color: #2B2B2B !important; }
      .fc .fc-list-empty { background: #0A0A0A; color: #B5B5B5; }
    `;
    document.head.appendChild(style);

    return () => {
      const el = document.getElementById(id);
      if (el) el.remove();
    };
  }, []);

  const handleEventClick = ({ event }) => {
    if (onClickCita) onClickCita(event.extendedProps);
  };

  const handleDateClick = ({ dateStr }) => {
    if (onClickFecha) onClickFecha(dateStr);
  };

  return (
    <div className="rounded-xl border border-[var(--color-bordes)] bg-[var(--color-tarjetas)] p-4 shadow-sm">
      <FullCalendar
        ref={calRef}
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin, listPlugin]}
        locale="es"
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay,listWeek',
        }}
        buttonText={{
          today: 'Hoy',
          month: 'Mes',
          week: 'Semana',
          day: 'Día',
          list: 'Lista',
        }}
        events={citasAEventos(citas)}
        eventClick={handleEventClick}
        dateClick={handleDateClick}
        allDayText="Todo el día"
        editable={false}
        selectable={false}
        dayMaxEvents={3}
        height="auto"
        nowIndicator={true}
        scrollTime="08:00:00"
        slotMinTime="06:00:00"
        slotMaxTime="21:00:00"
        slotDuration="00:30:00"
        eventTimeFormat={{
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
          meridiem: 'short',
        }}
        slotLabelFormat={{
          hour: 'numeric',
          minute: '2-digit',
          omitZeroMinute: false,
          meridiem: 'short',
          hour12: true
        }}
      />
    </div>
  );
};
