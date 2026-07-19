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
