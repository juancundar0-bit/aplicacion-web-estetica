# Pendientes y Deuda Técnica

Última actualización: 2026-12-01 (Sprint 2 de estabilización)

- **Prioridad Crítica (Base de datos remota):** Revisar y aplicar [009_habilitar_rls_y_politicas.sql](sql/009_habilitar_rls_y_politicas.sql) en el proyecto Supabase remoto tras validar en un entorno de pruebas.
- **Pruebas automatizadas:** Agregar suite de pruebas unitarias y E2E para los flujos críticos (agenda, caja, facturación y trabajadores).
- **Optimización de bundle:** Evaluar `code-splitting` para reducir el tamaño del chunk principal (> 500 kB reportado por Vite).
- **Linting restante:** Resolver las advertencias menores pendientes de `oxlint` (`only-export-components` y parámetros sin usar en comprobantes).
