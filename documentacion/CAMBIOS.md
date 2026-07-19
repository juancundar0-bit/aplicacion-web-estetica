# Historial de Cambios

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
