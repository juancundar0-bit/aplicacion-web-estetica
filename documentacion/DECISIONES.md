# Decisiones Técnicas y de Arquitectura

## 1. Convenciones de Commits (Conventional Commits)
El proyecto adopta **Conventional Commits** para mantener un historial limpio y legible:
- `feat:` Nuevas funcionalidades
- `fix:` Corrección de errores
- `style:` Cambios en la interfaz que no afectan lógica (CSS, UI)
- `docs:` Cambios en la documentación
- `refactor:` Cambios de código que no corrigen errores ni añaden funcionalidades

## 2. Arquitectura Feature-First
Toda la lógica de negocio se modulariza dentro de `src/modulos/` (ej. autenticacion, clientes, etc.) encapsulando componentes, servicios y validaciones específicas de cada dominio, manteniendo los elementos globales y reutilizables en la raíz de `src/`.

## 3. Manejo de Estilos y Diseño Premium
Uso estricto de **Tailwind CSS v4** consumiendo variables CSS provenientes del tema activo (`src/tema/vanessa/variables.css`). Se prohíbe el uso de colores duros en los componentes para garantizar consistencia visual e inspiración minimalista (Linear/Stripe).

## 4. Layout Principal con Drawer Móvil
El Layout Principal utiliza CSS Grid/Flexbox. En **Desktop** el Sidebar es permanente y colapsable. En **Móvil/Tablet** se utiliza un componente `Drawer` (cajón deslizante desde la izquierda con overlay oscuro). Las transiciones de página usan un efecto `fadeInPage` de 250ms para mantener la sensación de SPA fluida.

## 5. Breadcrumbs Dinámicos
Los breadcrumbs se generan automáticamente a partir del `pathname` de React Router usando un mapa de traducciones. No se escriben manualmente en cada página.

## 6. useCallback obligatorio en funciones de hooks usadas en useEffect
Toda función definida dentro de un custom hook (`use*.js`) que sea utilizada como dependencia de un `useEffect` externo **debe estar envuelta en `useCallback`**. De lo contrario, la función obtiene una nueva referencia en cada render, disparando el efecto infinitamente y causando bugs difíciles de rastrear (como formularios que se resetean al escribir). Regla: si la función no tiene dependencias de estado local del hook, usar `useCallback(fn, [])`.

## 7. Inputs nativos sobre librerías de terceros para formularios controlados
Los campos de formulario (especialmente teléfonos, fechas) deben usar `<input>` nativos de HTML siempre que sea posible. Las librerías externas de inputs (como `react-international-phone`) mantienen estado interno propio que entra en conflicto con el patrón de React controlado (`value` + `onChange`), causando que los campos queden bloqueados o no propaguen cambios. Si se necesita un campo especial (teléfono con bandera, selector de fecha), se construye como componente propio usando inputs nativos.

## 8. Integridad financiera en el módulo de Caja
- Una sola caja abierta por negocio (restricción en BD con `CASE WHEN activa THEN 1 END UNIQUE`).
- Los pagos de citas (`pagos_citas`) son **inmutables**: no se editan ni eliminan, solo se registran.
- Separación estricta entre `citas` (agendamiento), `pagos_citas` (comprobante de cobro) y `transacciones_caja` (movimientos contables de la caja).

