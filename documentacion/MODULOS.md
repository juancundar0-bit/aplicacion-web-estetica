# Módulos del Sistema

## 1. Módulo de Autenticación
- **Estado:** Finalizado ✅

## 2. Layout Principal y Navegación
- **Estado:** Finalizado ✅

## 3. Dashboard
- **Estado:** Finalizado ✅

## 4. Gestión de Clientes
- **Estado:** Finalizado ✅
- **Descripción:** CRUD completo con búsqueda GIN `pg_trgm`. Formulario unificado (crear/editar). Borrado lógico (desactivar). Pestañas en vista de detalle (Info, Pagos). WhatsApp con advertencias de duplicados. Exportar a Excel. Fila de tabla clickeable para navegar al detalle.
- **Bugfixes aplicados:** Campo de teléfono con `CampoTelefono` nativo (eliminado `react-international-phone`). Bug de `useCallback` en `obtenerDetalle` corregido (formulario de edición reseteaba en cada keystroke). Campo de fecha de nacimiento con formato `YYYY-MM-DD`.

## 5. Sistema de Agendamiento
- **Estado:** Finalizado ✅
- **Descripción:** Catálogo de servicios con activación/desactivación. Citas con FullCalendar (vistas mensual, semanal, diaria, lista). Modal inteligente de citas con búsqueda de cliente en tiempo real, selección múltiple de servicios y precio cobrado ajustable. Panel lateral de detalle de cita. Cobro de citas integrado con el módulo de Caja.

## 6. Control de Caja
- **Estado:** Finalizado ✅
- **Descripción:** Modelo de una sola caja por sesión laboral. Apertura y cierre de caja con saldo inicial y cierre. Registro de transacciones libres (ingresos y egresos manuales). Cobro de citas desde el modal de agendamiento (genera comprobante inmutable en `pagos_citas`). Dashboard con resumen del día (total ingresos, egresos, saldo actual). Historial de pagos por cliente en la pestaña "Pagos" del perfil.

## Próximos Módulos
- **Sprint 7:** Facturación por WhatsApp ⏳
- **Sprint 8:** Configuración del Negocio ⏳
- **Sprint 9:** Exportación a Excel ⏳
- **Sprint 10:** Optimización y QA ⏳
- **Sprint 11:** Versión 1.0.0 ⏳
