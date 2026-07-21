# 📋 PLAN DE REFACTORIZACIÓN - FACTURA PREMIUM COMPACTA

## ALCANCE GENERAL

**Todo debe quedar encapsulado en:** `src/modulos/facturacion/`

**No tocar jamás:**
- ❌ Agenda, Caja, Clientes, Servicios, Dashboard, Autenticación
- ❌ Sistema de Rutas, Supabase, Hooks compartidos, Componentes globales
- ❌ Configuración del proyecto

---

## 1️⃣ ARCHIVOS A MODIFICAR

### ModalVistaRecibo.jsx (dentro de `componentes/`)
- **Cambio**: Refactorizar como orquestador que usa ComprobanteProfesional
- **Lógica mantenida**: Captura, descarga, apertura de WhatsApp
- **Flujo WhatsApp correcto (técnicamente posible)**:
  1. Generar automáticamente imagen PNG
  2. Descargarla automáticamente
  3. Abrir chat de WhatsApp del cliente
  4. Pre-cargar mensaje automático
  5. Usuario adjunta manualmente la imagen descargada
- **Optimización de imagen**: Configurar correctamente `html-to-image` con scale, resolución, calidad
- **No crear módulos innecesarios**: Toda optimización en el mismo archivo

### generadorRecibo.js (dentro de `utilidades/`)
- **Cambio**: Agregar función para datos de empresa (NIT, dirección, teléfono, email)
- **Alcance**: Agregar solo una función auxiliar, las existentes no cambian

---

## 2️⃣ ARCHIVOS NUEVOS A CREAR

### ComprobanteProfesional.jsx (dentro de `componentes/`)
- **Propósito**: Componente que renderiza factura profesional compacta
- **Responsabilidad**: SOLO presentación visual
- **Tamaño**: Compacto (~500-550px de alto, cabe en una pantalla)
- **Props recibe**: `pago`, `cliente`, `servicios`, `metodos`, `estadoPago`, `colorEstado`
- **Ubicación**: `src/modulos/facturacion/componentes/ComprobanteProfesional.jsx`
- **Inspiración visual**: Apple Store, Stripe, Shopify, Square POS, Mercado Pago, Clínicas premium
- **Conserva**: Logo, colores corporativos, tipografía, tema oscuro, rosa institucional

### ComprobanteProfesionalPNG.jsx (dentro de `componentes/`)
- **Propósito**: Versión optimizada para generar imagen PNG de alta calidad
- **Responsabilidad**: Renderizar comprobante sin elementos de UI (botones, etc.)
- **Tamaño**: Optimizado para PNG (ajustar resolución, escala, calidad)
- **Props recibe**: Idénticas a ComprobanteProfesional
- **Ubicación**: `src/modulos/facturacion/componentes/ComprobanteProfesionalPNG.jsx`
- **Razón de separación**: La vista previa en el modal vs. la imagen para compartir requieren optimizaciones distintas

### utilidades/datosEmpresa.js (nuevo archivo)
- **Contenido**: Constantes de Vanessa Spa
  - NIT: (valor real o placeholder)
  - Dirección: (completa)
  - Teléfono: (principal)
  - WhatsApp: (principal)
  - Email: (soporte)
  - Horarios: (opcional)
- **Ubicación**: `src/modulos/facturacion/utilidades/datosEmpresa.js`

---

## 3️⃣ ARQUITECTURA DE LA SOLUCIÓN

```
ModalVistaRecibo.jsx (ORQUESTADOR)
  ├─ Estado: enviando, referencias
  ├─ Lógica: gestión de captura PNG y flujo WhatsApp
  ├─ Optimización: html-to-image con scale, resolución, calidad
  ├─ Renderiza:
  │   ├─ ComprobanteProfesional (vista previa en modal)
  │   └─ ComprobanteProfesionalPNG (ref para captura)
  └─ Acciones:
      ├─ Generar PNG
      ├─ Descargar PNG
      ├─ Abrir WhatsApp Web
      └─ Pre-cargar mensaje

ComprobanteProfesional.jsx (VISTA PREVIA)
  ├─ Encabezado: logo + datos empresa + número factura
  ├─ Información: Fecha, Hora, Estado
  ├─ Cliente: tarjeta compacta
  ├─ Servicios: tabla profesional (Servicio | Cant. | Precio | Subtotal)
  ├─ Totales: Subtotal + Descuentos + Total
  ├─ Métodos: información de pago desglosada
  └─ Pie: mensaje elegante + detalles comprobante

ComprobanteProfesionalPNG.jsx (PARA PNG)
  └─ Idéntica a ComprobanteProfesional
      pero optimizada para renderizar sin elementos extra

datosEmpresa.js
  ├─ NIT
  ├─ Dirección
  ├─ Teléfono
  ├─ WhatsApp
  ├─ Email
  └─ Horarios (opcional)
```

---

## 4️⃣ DISEÑO DEL COMPROBANTE

### Filosofía Visual
- No es una captura de interfaz web
- Parece una factura de software profesional
- Inspirado en: Apple Store, Stripe, Shopify, Square POS, Mercado Pago, Clínicas premium
- **Transmite**: Elegancia, exclusividad, limpieza, orden, profesionalismo

### Identidad Vanessa Spa
- ✅ Logo
- ✅ Colores corporativos (rosa #D89A9A)
- ✅ Tipografía (Poppins)
- ✅ Estilo elegante
- ✅ Tema oscuro (#0A0A0A)

### Encabezado (Compacto)
**Contiene:**
- Logo + "Vanessa Spa" + "Centro de Estética Premium"
- Número factura en línea
- Fecha y Hora compactas
- Estado con código de color
- NIT, Dirección, Teléfono, WhatsApp, Email

**Alura:** ~60-80px

### Información del Cliente (Tarjeta Compacta)
**Contiene:**
- Nombre
- Documento
- Teléfono
- WhatsApp
- Correo (si existe)

**Altura:** ~50-70px

### Servicios (Tabla Profesional)
**Estructura:**
| Servicio | Cantidad | Precio | Subtotal |
|----------|----------|--------|----------|

**Características:**
- Sin tarjetas individuales
- Líneas elegantes
- Alineación correcta de números (derecha)
- Bordes sutiles
- **Altura variable** según cantidad

### Totales (MÁS IMPORTANTE)
**Contiene:**
- Subtotal (pequeño)
- Descuentos si existen (si existe)
- Total (GRANDE, color institucional, text-4xl)

**Características:**
- Total es el elemento visual más importante
- Color rosa (#D89A9A)
- Tamaño significativamente mayor
- Espaciado dedicado

### Métodos de Pago
**Contiene:**
- Efectivo: $X
- Tarjeta: $X
- Transferencia: $X
- Nequi: $X
- Daviplata: $X
- (Mostrar solo los que se usaron)

**Si hay pagos divididos:** Mostrar desglose correcto

### Pie de Página (Elegante)
**Mensaje:**
```
Gracias por confiar en Vanessa Spa.
Esperamos atenderte nuevamente muy pronto.
```

**Detalles:**
- Comprobante generado electrónicamente
- No requiere firma
- Fecha de emisión
- Código interno

---

## 5️⃣ COMPACTACIÓN (ALTURA TOTAL)

- **Antes**: ~900-1000px (demasiado largo)
- **Después**: ~500-550px (cabe en una pantalla sin scroll)
- **Márgenes**: Reducidos 50%
- **Padding**: 2-3 espacios en lugar de 4
- **Espacios entre bloques**: Comprimidos

**Meta**: Que el comprobante completo sea visible sin necesidad de scroll en la mayoría de pantallas

---

## 6️⃣ FLUJO DE WHATSAPP (TÉCNICAMENTE CORRECTO)

**Paso 1: Captura PNG**
- Usar `html-to-image` con configuración correcta
- scale: 2 (para alta calidad)
- pixelRatio: 2
- backgroundColor: #0A0A0A (coherente con tema)
- Dimensiones: 1200px ancho (estándar para PNG)

**Paso 2: Descarga Automática**
- Generar blob
- Crear link descarga
- Descargar automáticamente como `factura_#0001.png`

**Paso 3: Abrir WhatsApp Web**
- Extraer número cliente (cliente.whatsapp)
- Formatear número colombiano (agregar +57 si es necesario)
- Abrir `https://wa.me/{numero}?text={mensaje}`

**Paso 4: Mensaje Pre-cargado**
```
Hola {nombre},

Adjuntamos el comprobante de tu servicio en Vanessa Spa.

Factura: #0001
Fecha: DD/MM/YYYY
Total: $XX.XXX

Muchas gracias por confiar en nosotros.
Te esperamos nuevamente muy pronto.

Vanessa Spa - Centro de Estética Premium
```

**Paso 5: Usuario Adjunta Imagen**
- Imagen ya descargada en descargas
- Usuario abre el chat de WhatsApp Web (abierto automáticamente)
- Usuario adjunta manualmente la imagen desde descargas
- Usuario envía

**Restricción técnica respetada**: No se puede adjuntar imagen automáticamente desde web (no es posible acceder al sistema de archivos del usuario de esa forma)

---

## 7️⃣ VERIFICACIÓN OBLIGATORIA (ANTES DE DAR POR TERMINADO)

**Compilación:**
- ✅ `npm run build` sin errores
- ✅ `npm run dev` funciona correctamente

**Comprobante:**
- ✅ Cabe en una pantalla sin scroll (max 500-550px)
- ✅ Imagen PNG se genera correctamente
- ✅ PNG tiene alta calidad
- ✅ Descarga se ejecuta automáticamente
- ✅ PNG se puede abrir y ver correctamente

**Funcionalidad:**
- ✅ Modal abre correctamente
- ✅ Botón "Enviar por WhatsApp" funciona
- ✅ WhatsApp Web se abre con número correcto
- ✅ Mensaje está pre-cargado
- ✅ Usuario puede adjuntar imagen descargada

**Impacto en otros módulos:**
- ✅ HistorialPagosCliente (Clientes) funciona igual
- ✅ TablaFacturas (Facturación) funciona igual
- ✅ Ningún cambio en Agenda, Caja, Servicios, Dashboard
- ✅ Rutas funcionan normalmente
- ✅ Supabase no se vio afectado

---

## 8️⃣ RESTRICCIONES CONFIRMADAS

- ❌ NO modificar Agenda
- ❌ NO modificar Caja
- ❌ NO modificar Clientes
- ❌ NO modificar Servicios
- ❌ NO modificar Dashboard
- ❌ NO modificar Autenticación
- ❌ NO modificar Rutas
- ❌ NO modificar Supabase
- ❌ NO modificar Hooks compartidos
- ❌ NO modificar Componentes globales
- ❌ NO modificar Configuración del proyecto
- ❌ **100% encapsulado en `src/modulos/facturacion/`**

---

## ✅ RESUMEN

Este plan:
- ✅ Mejora completamente la visual sin tocar la lógica
- ✅ Mantiene la identidad Vanessa Spa (colores, tipografía, logo)
- ✅ Crea una factura profesional compacta (~500-550px)
- ✅ Inspira visualización en software premium (Stripe, Apple, Shopify)
- ✅ NO crea módulos innecesarios (optimización en html-to-image)
- ✅ Implementa flujo WhatsApp técnicamente correcto (sin falsas promesas)
- ✅ Separa vista previa (modal) de imagen PNG
- ✅ No afecta ningún otro módulo
- ✅ Optimiza para WhatsApp, descarga e impresión
- ✅ Mantiene compatibilidad con HistorialPagosCliente
- ✅ Es modular, limpio y fácil de mantener
- ✅ Fácil de revertir si es necesario
- ✅ Todas las verificaciones documentadas

---

## 📊 RESUMEN TÉCNICO

| Aspecto | Detalle |
|--------|---------|
| **Archivos a modificar** | 1 (ModalVistaRecibo.jsx, generadorRecibo.js) |
| **Archivos a crear** | 3 (ComprobanteProfesional.jsx, ComprobanteProfesionalPNG.jsx, datosEmpresa.js) |
| **Módulos afectados** | Solo Facturación |
| **Altura comprobante** | 500-550px (antes: 900-1000px) |
| **Cambios en BD** | 0 |
| **Cambios en Rutas** | 0 |
| **Cambios en Supabase** | 0 |
| **Cambios en otros módulos** | 0 |
| **Estimado de tiempo** | 45-60 minutos |
| **Riesgo** | Muy bajo (encapsulado) |

---

**Estado**: ⏳ Pendiente de aprobación (versión 2 con correcciones)
**Próximo paso**: Aprueba este plan y procederé con la implementación completa

---

## 🔄 CAMBIOS RESPECTO A VERSIÓN ANTERIOR

✅ Removido: `optimizadorWhatsApp.js` (no necesario)
✅ Agregado: `ComprobanteProfesionalPNG.jsx` (separar vista previa de PNG)
✅ Clarificado: Flujo WhatsApp técnicamente correcto (sin adjuntar automáticamente)
✅ Detallado: Diseño inspirado en software premium (no copiar, solo estilo)
✅ Especificado: Compactación con altura máxima 500-550px
✅ Agregado: Encabezado con todos los datos (NIT, dirección, teléfono, etc.)
✅ Detallado: Tabla profesional de servicios (4 columnas)
✅ Enfatizado: Total como elemento más importante visualmente
✅ Especificado: Desglose de métodos de pago divididos
✅ Agregado: Pie de página con datos de comprobante
✅ Detallado: Verificación obligatoria punto por punto
✅ Confirmado: 100% encapsulado en módulo de Facturación
