# Historial de Cambios

## [0.9.1] - 19/07/2026

**Hora:** 19:15
**Motivo del cambio:** Sprint 6.1 — Bugfixes módulo Clientes (UX y lógica de React)
**Cambios:**

- **Tabla de Clientes — menú de 3 puntos:** Se eliminó la dependencia del componente `DropdownAcciones` externo por fila, que causaba conflictos en los event listeners cuando se renderizaban 25+ instancias simultáneas. El menú fue reemplazado con estado centralizado (`menuAbiertoId`) y un único listener global para cerrado. Luego, a petición del usuario, se eliminó completamente la columna de acciones ya que la fila es clickeable.
- **Tabla de Clientes — clic en fila:** Se añadió `onClick` en el `<tr>` de cada cliente para navegar directamente al detalle. El `<td>` de acciones tenía `stopPropagation` para evitar conflictos. Finalmente se dejó solo el clic en fila tras eliminar las acciones.
- **Formulario de Cliente — campos bloqueados (causa raíz):** Se identificó un bug crítico de React: `obtenerDetalle` en `useClientes.js` no estaba memoizada con `useCallback`. Al no tener referencia estable, aparecía como nueva función en cada render, disparando el `useEffect` de `PaginaEditarCliente` en cada keystroke. Esto causaba que los datos originales del cliente sobreescribieran el estado del formulario continuamente, impidiendo editar. **Solución:** `obtenerDetalle` y `limpiarError` envueltos en `useCallback`. `PaginaEditarCliente` refactorizado con `useRef` para garantizar carga única por ID.
- **Formulario de Cliente — campo de teléfono:** Se reemplazó el componente externo `react-international-phone` (`InputTelefono`) por un `CampoTelefono` propio con `<input type="tel">` nativo. El componente externo tenía estado interno que entraba en conflicto con el patrón de React controlado del formulario, bloqueando el tipeo.
- **Formulario de Cliente — campo de fecha:** La fecha de nacimiento devuelta por Supabase incluye tiempo completo (`YYYY-MM-DDTHH:mm:ssZ`). Se añadió `.split('T')[0]` para entregar solo `YYYY-MM-DD` al `<input type="date">`, evitando que el campo apareciera vacío al editar.
- **PaginaEditarCliente — cargando compartido:** Se separó el estado `cargando` del hook (para el loader inicial) del `guardando` local (para el submit). El formulario ahora recibe `cargando={guardando}`, evitando que los campos queden `disabled` durante la carga inicial de datos.

**Archivos modificados:**
- `src/modulos/clientes/componentes/TablaClientes.jsx` — Eliminada columna acciones, fila clickeable
- `src/modulos/clientes/componentes/FormularioCliente.jsx` — Reemplazado `InputTelefono` por `CampoTelefono` nativo, fix fecha
- `src/modulos/clientes/paginas/PaginaEditarCliente.jsx` — Separación cargando/guardando, `useRef` para carga única
- `src/modulos/clientes/ganchos/useClientes.js` — `obtenerDetalle` y `limpiarError` con `useCallback`
- `src/modulos/clientes/validaciones/clientes.js` — Validación de WhatsApp más permisiva (acepta espacios y guiones)

---

## [0.9.0] - 19/07/2026

**Hora:** 18:00
**Motivo del cambio:** Sprint 6 — Control de Caja
**Archivos SQL creados:**
- `documentacion/sql/004_caja_y_pagos.sql` — Tablas `caja_sesiones`, `transacciones_caja`, `pagos_citas`. Restricciones: una sola caja abierta por negocio, pagos inmutables, FK estrictas con ON DELETE RESTRICT.
- `documentacion/sql/004_verificacion_caja_y_pagos.sql` — Script de verificación/testing de la migración.
**Archivos creados:**
- `src/modulos/caja/servicios/cajaServicio.js` — Lógica de apertura/cierre de caja, registro de transacciones libres (ingresos/egresos), cobro de citas y consulta de historial de pagos por cliente.
- `src/modulos/caja/paginas/PaginaCaja.jsx` — Dashboard de caja: resumen de movimientos, apertura/cierre, listado de transacciones del día.
- `src/modulos/caja/componentes/ModalTransaccionLibre.jsx` — Modal para registrar ingresos y egresos manuales con validación de monto y descripción.
- `src/modulos/agendamiento/componentes/ModalCobrarCita.jsx` — Modal integrado en `ModalCita.jsx` para cobrar servicios de una cita y generar el comprobante de pago.
- `src/modulos/clientes/componentes/HistorialPagosCliente.jsx` — Pestaña "Pagos" en el perfil del cliente con listado de todos sus comprobantes de pago.
**Archivos modificados:**
- `src/tema/vanessa/iconos.js` — Nuevos iconos: `Banknote`, `TrendingUp`, `TrendingDown`, `ArrowUpRight`, `ArrowDownRight`, `Activity`, `Clock`, `FileText`, `CheckCircle2`.
- `src/rutas/index.jsx` — Añadida ruta `/caja`.
- `src/modulos/agendamiento/componentes/ModalCita.jsx` — Integración del botón de cobro y modal de cobro.

---



**Hora:** 17:10
**Motivo del cambio:** Finalización Módulo de Citas (Integración FullCalendar & UX)
**Cambios:**
- Instalación e integración del paquete `@fullcalendar` (v6.1.21).
- Creación de `CalendarioPrincipal.jsx` con vistas Mensual, Semanal, Diaria y de Lista integradas al tema `vanessa`.
- Manejo inteligente del clic/selección de calendario (paso automático de hora según celda seleccionada a `ModalCita`).
- Modificación del componente base `Modal.jsx` para utilizar `createPortal` de React-DOM y garantizar independencia de su capa (`z-index`) evitando cortes y comportamientos anómalos de `overflow` en los calendarios.
- `PaginaAgenda.jsx` completamente reescrita para embeber FullCalendar y mostrar detalle de citas en panel lateral derecho.

## [0.7.0] - 19/07/2026

**Hora:** 13:57
**Motivo del cambio:** Módulo de Citas (Sprint 5) y Refactorización Global
**Cambios globales:**
- Renombrado global de todos los hooks personalizados de español (`usar*`) a inglés (`use*`) para alinear con las convenciones oficiales de React y solucionar todos los warnings de `eslint-plugin-react-hooks`.
- Modificación del componente `Modal.jsx` para admitir scroll interno (`overflow-y-auto` con `m-auto`) para prevenir desbordes de contenido en formularios extensos.
**Archivos creados (Módulo de Citas):**
- `src/modulos/agendamiento/servicios/citasServicio.js` — Lógica CRUD para citas, con "transacción" simulada para relacionar múltiples servicios (`citas_servicios`) y fall-back.
- `src/modulos/agendamiento/ganchos/useCitas.js` — Gestión de estado global de las citas.
- `src/modulos/agendamiento/validaciones/citas.js` — Validaciones horarias avanzadas y función generadora `calcularHoraFin`.
- `src/modulos/agendamiento/componentes/ModalCita.jsx` — Formulario super-inteligente de citas.
- `src/modulos/agendamiento/componentes/BuscadorClienteInteligente.jsx` — Buscador "As-You-Type" de clientes para agilizar agendamiento.
- `src/modulos/agendamiento/componentes/SelectorServiciosMultiple.jsx` — Selección de múltiples servicios permitiendo modificar el precio base por "precio cobrado" final.
- `src/modulos/agendamiento/paginas/PaginaAgenda.jsx` — Vista provisional de tarjetas de citas (Pre-FullCalendar).
**Archivos modificados:**
- `src/rutas/index.jsx` — Rutas ajustadas para nueva `PaginaAgenda` (movida desde el placeholder antiguo `src/modulos/agenda`).
- `src/tema/vanessa/iconos.js` — Nuevos iconos (`CheckCircle2`, `FileText`).

## [0.6.0] - 19/07/2026

**Hora:** 13:20
**Motivo del cambio:** Módulo de Servicios (Inicio Sprint 5)
**Archivos SQL creados:**
- `documentacion/sql/003_servicios_y_citas.sql` — Tablas `servicios`, `citas`, `citas_servicios` con índices, checks de validación horaria (`hora_fin > hora_inicio`) y desactivación de RLS para seguir arquitectura.
**Archivos creados:**
- `src/modulos/agendamiento/constantes/servicios.js` — Constantes centralizadas.
- `src/modulos/agendamiento/validaciones/servicios.js` — Validaciones de duraciones, precios y nombres de servicios.
- `src/modulos/agendamiento/servicios/serviciosServicio.js` — CRUD de Supabase para servicios.
- `src/modulos/agendamiento/ganchos/usarServicios.js` — Hook de estado para listar y operar servicios.
- `src/modulos/agendamiento/componentes/ModalServicio.jsx` — Formulario emergente para crear/editar servicios.
- `src/modulos/agendamiento/paginas/PaginaServicios.jsx` — Vista de catálogo con tabla, filtros y acciones de activar/desactivar.
**Archivos modificados:**
- `src/rutas/index.jsx` — Añadida subruta `/servicios`.
- `src/tema/vanessa/iconos.js` — Añadidos `Scissors`, `ToggleLeft`, `ToggleRight`, `Timer`, `Tag`.

## [0.5.0] - 19/07/2026

**Hora:** 00:47
**Motivo del cambio:** Gestión de Clientes (Sprint 4)
**Dependencias instaladas:**
- `react-hot-toast` — Para notificaciones de éxito/error globales.
- `react-international-phone` — Selector de país con banderas para números telefónicos.
- `xlsx` — Exportación real a Excel con filtros respetados.
**Archivos SQL creados:**
- `documentacion/sql/002_clientes.sql` — Tabla clientes con pg_trgm, triggers de robustez (`actualizado_en`, `nombre_busqueda`) y RLS documentado.
**Archivos creados:**
- `src/modulos/clientes/constantes/clientes.js` — Constantes centralizadas.
- `src/modulos/clientes/validaciones/clientes.js` — Lógica de validación (warning duplicados).
- `src/modulos/clientes/servicios/clientesServicio.js` — CRUD Supabase (con parche `limpiarPayload` para evitar 400 Bad Request).
- `src/modulos/clientes/servicios/excelServicio.js` — Exportación de clientes usando xlsx y filtros.
- `src/modulos/clientes/ganchos/usarClientes.js` — Gestión de estado, manejo de `cargandoInicial` para evitar parpadeos y catch duplicados.
- `src/modulos/clientes/componentes/*` — FormularioCliente, TablaClientes, ModalEliminar, TabsDetalleCliente.
- `src/modulos/clientes/paginas/*` — PaginaClientes, PaginaNuevoCliente, PaginaEditarCliente, PaginaDetalleCliente.
- `src/componentes/ui/Modal.jsx` — Modal reutilizable.
- `src/componentes/ui/Paginacion.jsx` — Componente de paginación.
- `src/componentes/ui/CampoBusqueda.jsx` — Input de búsqueda con debounce.
- `src/componentes/ui/Tabs.jsx` — Componente de pestañas.
- `src/componentes/ui/DropdownAcciones.jsx` — Menú desplegable.
- `src/componentes/ui/Select.jsx` — Select desplegable estilizado.
- `src/componentes/ui/InputTelefono.jsx` — Input telefónico con selector de país.
**Archivos modificados:**
- `src/rutas/index.jsx` — Nuevas subrutas `/clientes/*`.
- `src/App.jsx` — Toaster integrado.
- `src/tema/vanessa/iconos.js` — Más iconos Lucide.

## [0.4.0] - 19/07/2026
Módulo Dashboard (Sprint 3)

## [0.3.0] - 18/07/2026
Layout Principal y Navegación (Sprint 2)

## [0.2.0] - 18/07/2026
Módulo de Autenticación (Sprint 1)

## [0.1.0] - 18/07/2026
Configuración Inicial y Arquitectura (Sprint 0)
