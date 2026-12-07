-- ============================================================
-- Script: 009_habilitar_rls_y_politicas.sql
-- Propósito: Habilitar Row Level Security (RLS) y políticas
--            de mínimo privilegio para Vanessa Spa Admin.
-- IMPORTANTE: Revisar y probar en entorno aislado antes de
--             aplicar en producción.
-- ============================================================

-- 1. Función auxiliar segura para verificar si el usuario autenticado
--    pertenece a la tabla de administradores (public.perfiles).
--    Se usa SECURITY DEFINER + search_path fijo para evitar recursión en perfiles.
CREATE OR REPLACE FUNCTION public.es_administrador()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT auth.uid() IS NOT NULL
     AND EXISTS (
       SELECT 1
       FROM public.perfiles p
       WHERE p.id = auth.uid()
     );
$$;

REVOKE ALL ON FUNCTION public.es_administrador() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.es_administrador() TO authenticated;

-- 2. Habilitar RLS en todas las tablas del esquema público
ALTER TABLE public.perfiles           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clientes           ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.servicios          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.citas_servicios    ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cajas              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pagos              ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transacciones_caja ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracion      ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trabajadores       ENABLE ROW LEVEL SECURITY;

-- 3. Revocar permisos innecesarios al rol anónimo (anon) y otorgar permisos base mínimos a authenticated
REVOKE ALL ON public.perfiles, public.clientes, public.servicios,
              public.citas, public.citas_servicios, public.cajas,
              public.pagos, public.transacciones_caja, public.configuracion,
              public.trabajadores FROM PUBLIC, anon;

GRANT SELECT, UPDATE ON public.perfiles TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.clientes, public.cajas, public.pagos,
                                public.transacciones_caja, public.configuracion,
                                public.trabajadores TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.servicios, public.citas,
                                        public.citas_servicios TO authenticated;

-- 4. Políticas para public.perfiles (solo lectura y actualización propia)
DROP POLICY IF EXISTS "perfiles_select_propio" ON public.perfiles;
CREATE POLICY "perfiles_select_propio"
  ON public.perfiles FOR SELECT
  TO authenticated
  USING (id = auth.uid());

DROP POLICY IF EXISTS "perfiles_update_propio" ON public.perfiles;
CREATE POLICY "perfiles_update_propio"
  ON public.perfiles FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- 5. Políticas para tablas operativas (acceso exclusivo a administradores en perfiles)

-- 5.1 clientes (sin DELETE físico desde frontend; usar soft-delete si aplica)
DROP POLICY IF EXISTS "clientes_admin_select" ON public.clientes;
CREATE POLICY "clientes_admin_select" ON public.clientes FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "clientes_admin_insert" ON public.clientes;
CREATE POLICY "clientes_admin_insert" ON public.clientes FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "clientes_admin_update" ON public.clientes;
CREATE POLICY "clientes_admin_update" ON public.clientes FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 5.2 servicios (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "servicios_admin_select" ON public.servicios;
CREATE POLICY "servicios_admin_select" ON public.servicios FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_insert" ON public.servicios;
CREATE POLICY "servicios_admin_insert" ON public.servicios FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_update" ON public.servicios;
CREATE POLICY "servicios_admin_update" ON public.servicios FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "servicios_admin_delete" ON public.servicios;
CREATE POLICY "servicios_admin_delete" ON public.servicios FOR DELETE TO authenticated USING (public.es_administrador());

-- 5.3 citas (SELECT, INSERT, UPDATE, DELETE para rollback/limpieza)
DROP POLICY IF EXISTS "citas_admin_select" ON public.citas;
CREATE POLICY "citas_admin_select" ON public.citas FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_insert" ON public.citas;
CREATE POLICY "citas_admin_insert" ON public.citas FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_update" ON public.citas;
CREATE POLICY "citas_admin_update" ON public.citas FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_admin_delete" ON public.citas;
CREATE POLICY "citas_admin_delete" ON public.citas FOR DELETE TO authenticated USING (public.es_administrador());

-- 5.4 citas_servicios (SELECT, INSERT, UPDATE, DELETE)
DROP POLICY IF EXISTS "citas_servicios_admin_select" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_select" ON public.citas_servicios FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_insert" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_insert" ON public.citas_servicios FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_update" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_update" ON public.citas_servicios FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "citas_servicios_admin_delete" ON public.citas_servicios;
CREATE POLICY "citas_servicios_admin_delete" ON public.citas_servicios FOR DELETE TO authenticated USING (public.es_administrador());

-- 5.5 cajas (sin DELETE físico; cierre mediante estado)
DROP POLICY IF EXISTS "cajas_admin_select" ON public.cajas;
CREATE POLICY "cajas_admin_select" ON public.cajas FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "cajas_admin_insert" ON public.cajas;
CREATE POLICY "cajas_admin_insert" ON public.cajas FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "cajas_admin_update" ON public.cajas;
CREATE POLICY "cajas_admin_update" ON public.cajas FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 5.6 pagos (sin DELETE físico; anulación lógica)
DROP POLICY IF EXISTS "pagos_admin_select" ON public.pagos;
CREATE POLICY "pagos_admin_select" ON public.pagos FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "pagos_admin_insert" ON public.pagos;
CREATE POLICY "pagos_admin_insert" ON public.pagos FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "pagos_admin_update" ON public.pagos;
CREATE POLICY "pagos_admin_update" ON public.pagos FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 5.7 transacciones_caja (sin DELETE físico; anulación lógica)
DROP POLICY IF EXISTS "transacciones_caja_admin_select" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_select" ON public.transacciones_caja FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "transacciones_caja_admin_insert" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_insert" ON public.transacciones_caja FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "transacciones_caja_admin_update" ON public.transacciones_caja;
CREATE POLICY "transacciones_caja_admin_update" ON public.transacciones_caja FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 5.8 configuracion (sin DELETE físico)
DROP POLICY IF EXISTS "configuracion_admin_select" ON public.configuracion;
CREATE POLICY "configuracion_admin_select" ON public.configuracion FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "configuracion_admin_insert" ON public.configuracion;
CREATE POLICY "configuracion_admin_insert" ON public.configuracion FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "configuracion_admin_update" ON public.configuracion;
CREATE POLICY "configuracion_admin_update" ON public.configuracion FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 5.9 trabajadores (sin DELETE físico; estado activo/inactivo)
DROP POLICY IF EXISTS "trabajadores_admin_select" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_select" ON public.trabajadores FOR SELECT TO authenticated USING (public.es_administrador());
DROP POLICY IF EXISTS "trabajadores_admin_insert" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_insert" ON public.trabajadores FOR INSERT TO authenticated WITH CHECK (public.es_administrador());
DROP POLICY IF EXISTS "trabajadores_admin_update" ON public.trabajadores;
CREATE POLICY "trabajadores_admin_update" ON public.trabajadores FOR UPDATE TO authenticated USING (public.es_administrador()) WITH CHECK (public.es_administrador());

-- 6. Restringir ejecución de RPCs y vistas únicamente a usuarios autenticados
REVOKE ALL ON FUNCTION public.rpc_obtener_estado_lealtad(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_obtener_estado_lealtad(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_resumen_trabajador(UUID, DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_resumen_trabajador(UUID, DATE, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_historial_actividad_trabajador(UUID, DATE, DATE) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_historial_actividad_trabajador(UUID, DATE, DATE) TO authenticated;

REVOKE ALL ON FUNCTION public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rpc_completar_y_cobrar_cita(UUID, UUID, NUMERIC, metodo_pago, TEXT, UUID, NUMERIC, NUMERIC, descuento_tipo, JSONB) TO authenticated;

REVOKE ALL ON public.vista_caja_periodos FROM anon;
GRANT SELECT ON public.vista_caja_periodos TO authenticated;
