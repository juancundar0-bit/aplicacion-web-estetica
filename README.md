# Vanessa Spa Admin — Plataforma Administrativa para Centros de Estética

Aplicación web administrativa (SPA) diseñada para la gestión integral de centros de estética y spas: agenda de citas, clientes, programa de fidelización, servicios, caja diaria, facturación con comprobantes y talento humano.

---

## Problema que resuelve

Centraliza en una sola interfaz web la operación diaria de un centro de estética, evitando el uso de planillas manuales dispersas, cruces de horarios, descontrol en el flujo de caja y pérdida del historial de atención de clientes.

## Público objetivo

- Administradores y propietarios de centros de estética, spas y salones de belleza.
- Negocios de servicios personales que requieren control operativo de citas, caja y comisiones.

---

## Funcionalidades implementadas

- **Autenticación y control de acceso:** Inicio de sesión y recuperación de contraseña mediante Supabase Auth (`RutaProtegida` / `RutaPublica`).
- **Dashboard operativo:** Resumen de indicadores y tabla de próximas citas.
- **Gestión de clientes:** Registro, edición, ficha de detalle, historial de pagos y exportación a Excel (`.xlsx`).
- **Agenda y citas:** Calendario interactivo con FullCalendar, asignación de múltiples servicios y trabajadores por cita.
- **Programa de fidelización:** Seguimiento automático de visitas pagadas (beneficio en cada visita múltiplo de 10).
- **Gestión de servicios:** Catálogo de servicios con precios y duración.
- **Control de caja:** Apertura/cierre de caja diaria, registro de ingresos/egresos libres y cobro de citas mediante RPC transaccional.
- **Facturación y comprobantes:** Historial de pagos, vista de recibo profesional y exportación a PDF, PNG, impresión y envío por WhatsApp.
- **Módulo de trabajadores:** Directorio de talento humano, estado activo/inactivo e historial de servicios y adelantos.
- **Configuración del negocio:** Parámetros generales del establecimiento.

---

## Tecnologías utilizadas

- **Frontend:** React 19, Vite 8, Tailwind CSS 4, React Router DOM 7
- **Calendario y visualización:** FullCalendar 6, Recharts 3, Lucide React, React Hot Toast
- **Exportación e impresión:** jsPDF, html2canvas, html-to-image, react-to-print, SheetJS (`xlsx`)
- **Backend como servicio (BaaS):** Supabase (Auth, PostgreSQL y funciones RPC)
- **Calidad:** Oxlint

---

## Arquitectura general

La aplicación sigue una arquitectura modular por dominios dentro de `src/modulos/`, separando la interfaz, los hooks de estado, las validaciones y la capa de servicios hacia Supabase.

```
src/
├── activos/          # Recursos estáticos (logo)
├── componentes/ui/   # Componentes de interfaz reutilizables
├── configuracion/    # Lectura y validación de variables de entorno
├── constantes/       # Constantes globales
├── contexto/         # Contexto de autenticación
├── errores/          # ErrorBoundary y Pagina404
├── ganchos/          # Hooks compartidos
├── layouts/          # LayoutAutenticacion y LayoutPrincipal
├── middleware/       # RutaProtegida y RutaPublica
├── modulos/          # Módulos por dominio:
│   ├── agendamiento/ # Agenda, citas, servicios y lealtad
│   ├── autenticacion/# Login y recuperación de contraseña
│   ├── caja/         # Caja diaria y transacciones
│   ├── clientes/     # CRUD clientes, historial y exportación Excel
│   ├── configuracion/# Parámetros del negocio
│   ├── dashboard/    # Panel principal
│   ├── facturacion/  # Comprobantes PDF/PNG/impresión
│   └── trabajadores/ # Talento humano y resumen por trabajador
├── proveedores/      # ProveedorAutenticacion
├── rutas/            # Enrutamiento principal
├── servicios/        # Servicios transversales
├── supabase/         # Cliente y capa Auth de Supabase
└── tema/             # Tokens visuales e iconos
```

---

## Requisitos

- Node.js `>= 20` (probado en `v24.18.0`) y npm `>= 10`
- Proyecto en [Supabase](https://supabase.com) con PostgreSQL y Auth configurados

## Instalación

```bash
git clone https://github.com/juancundar0-bit/aplicacion-web-estetica.git
cd aplicacion-web-estetica
npm ci
```

## Configuración de variables de entorno

1. Copia `.env.example` como `.env`:
   ```bash
   cp .env.example .env
   ```
2. Completa las variables públicas de cliente de tu proyecto Supabase:
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu_clave_publica_anon_o_publishable
   ```
   > **Nota:** Nunca subas el archivo `.env` al repositorio ni utilices claves `service_role` en el frontend.

## Configuración de base de datos

En el SQL Editor de tu proyecto Supabase, ejecuta en orden los scripts ubicados en `documentacion/sql/`:
1. `001_perfiles.sql` a `004_caja_y_pagos.sql`
2. `006_configuracion_negocio.sql` a `008_modulo_trabajadores.sql`
3. `009_habilitar_rls_y_politicas.sql` *(migración recomendada para habilitar Row Level Security y políticas de mínimo privilegio)*

Crea el usuario administrador en **Supabase Authentication** y registra su `id` en `public.perfiles`.

## Ejecución local y comandos disponibles

```bash
npm run dev       # Inicia el servidor de desarrollo Vite
npm run build     # Compila la aplicación para producción en dist/
npm run preview   # Previsualiza el build de producción localmente
npm run lint      # Ejecuta análisis estático con oxlint
```

---

## Seguridad

- Las variables de entorno `.env` están excluidas del control de versiones mediante `.gitignore`.
- La aplicación cliente utiliza únicamente la URL del proyecto y la clave pública `anon`/`publishable`.
- Se incluye el script `documentacion/sql/009_habilitar_rls_y_politicas.sql` para habilitar **Row Level Security (RLS)** en todas las tablas y restringir el acceso únicamente a administradores autenticados registrados en `public.perfiles`.

## Estado actual

- Compilación de producción (`vite build`) y análisis estático (`oxlint`, 0 errores) verificados localmente.
- Pendiente de validación funcional completa con base de datos aislada y aplicación de políticas RLS en entorno remoto.

## Capturas y demostración

- *Espacio reservado para capturas reales de los módulos internos (en preparación tras validación con datos de demostración).*
- *Espacio reservado para enlace de demostración pública.*

## Autoría

Desarrollado por **Juan David Cundar Cundar** ([GitHub](https://github.com/juancundar0-bit)).
