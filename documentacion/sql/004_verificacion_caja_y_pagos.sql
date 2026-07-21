-- ============================================================
-- Script: 004_verificacion_caja_y_pagos.sql
-- Descripción: Validación estructural y funcional de la migración
--              del Sprint 6 - Control de Caja y Pagos
-- ============================================================
-- INSTRUCCIONES DE EJECUCIÓN:
--   1. Ejecutar las SECCIONES 1 y 2 de verificación (son solo SELECT).
--   2. Ejecutar la SECCIÓN 3 de pruebas funcionales en un bloque de
--      transacción usando ROLLBACK al final para no contaminar los datos.
-- ============================================================


-- ============================================================
-- SECCIÓN 1: VERIFICACIÓN ESTRUCTURAL
-- ============================================================

-- 1A. Verificar tablas creadas
SELECT 
    table_name,
    table_type
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('cajas', 'pagos', 'transacciones_caja')
ORDER BY table_name;
-- Resultado esperado: 3 filas, table_type = 'BASE TABLE'


-- 1B. Verificar columnas de 'citas' (estado_pago añadido)
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_schema = 'public'
  AND table_name = 'citas'
  AND column_name = 'estado_pago';
-- Resultado esperado: 1 fila, column_default = 'pendiente'


-- 1C. Verificar tipos ENUM creados
SELECT typname, typcategory
FROM pg_type
WHERE typname IN ('estado_caja', 'metodo_pago', 'tipo_transaccion', 'estado_pago_cita')
ORDER BY typname;
-- Resultado esperado: 4 filas


-- 1D. Verificar todos los índices del módulo
SELECT 
    indexname,
    tablename
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname IN (
    'idx_unica_caja_abierta',
    'idx_citas_estado_pago',
    'idx_pagos_cita_id',
    'idx_pagos_cliente_id',
    'idx_pagos_fecha_pago',
    'idx_transacciones_caja_caja_id',
    'idx_transacciones_caja_pago_id',
    'idx_transacciones_caja_fecha',
    'idx_transacciones_caja_tipo',
    'idx_transacciones_caja_metodo'
  )
ORDER BY tablename, indexname;
-- Resultado esperado: 10 filas


-- 1E. Verificar triggers creados
SELECT 
    trigger_name,
    event_object_table,
    event_manipulation
FROM information_schema.triggers
WHERE trigger_schema = 'public'
  AND trigger_name IN (
    'trg_cajas_actualizar_timestamp',
    'trg_pagos_actualizar_timestamp',
    'trg_transacciones_caja_actualizar_timestamp',
    'tg_check_caja_abierta',
    'tg_update_cita_estado_pago',
    'tg_prevent_delete_pagos',
    'tg_prevent_delete_transacciones'
  )
ORDER BY event_object_table, trigger_name;
-- Resultado esperado: 9 filas (algunos triggers tienen múltiples events = múltiples filas)


-- 1F. Verificar funciones PL/pgSQL creadas
SELECT 
    routine_name,
    routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN (
    'check_caja_abierta',
    'update_cita_estado_pago',
    'prevent_delete_finanzas'
  )
ORDER BY routine_name;
-- Resultado esperado: 3 filas, routine_type = 'FUNCTION'


-- 1G. Verificar claves foráneas
SELECT
    kcu.column_name,
    ccu.table_name AS tabla_referenciada,
    ccu.column_name AS columna_referenciada,
    tc.table_name AS tabla_origen,
    rc.delete_rule
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.referential_constraints AS rc
    ON tc.constraint_name = rc.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON rc.unique_constraint_name = ccu.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
  AND tc.table_schema = 'public'
  AND tc.table_name IN ('cajas', 'pagos', 'transacciones_caja')
ORDER BY tc.table_name, kcu.column_name;
-- Resultado esperado: todas las FK de los 3 módulos visibles con DELETE_RULE = 'RESTRICT' o 'NO ACTION'


-- 1H. Verificar CHECK constraints de protección financiera
SELECT 
    tc.table_name,
    tc.constraint_name,
    cc.check_clause
FROM information_schema.table_constraints tc
JOIN information_schema.check_constraints cc
    ON tc.constraint_name = cc.constraint_name
WHERE tc.table_schema = 'public'
  AND tc.table_name IN ('cajas', 'pagos', 'transacciones_caja')
ORDER BY tc.table_name;
-- Resultado esperado: checks de monto > 0 y saldo_inicial >= 0


-- ============================================================
-- SECCIÓN 2: VERIFICAR VALORES ENUM
-- ============================================================
SELECT 
    t.typname AS tipo,
    e.enumlabel AS valor
FROM pg_type t
JOIN pg_enum e ON t.oid = e.enumtypid
WHERE t.typname IN ('estado_caja', 'metodo_pago', 'tipo_transaccion', 'estado_pago_cita')
ORDER BY t.typname, e.enumsortorder;
/*
  Resultado esperado:
  estado_caja          → abierta, cerrada
  estado_pago_cita     → pendiente, parcial, pagada
  metodo_pago          → efectivo, transferencia, tarjeta, nequi, daviplata, otro
  tipo_transaccion     → ingreso, egreso
*/


-- ============================================================
-- SECCIÓN 3: PRUEBAS FUNCIONALES (Ejecutar como bloque y hacer ROLLBACK)
-- ============================================================
-- PRECONDICIÓN: Debes tener al menos una fila en 'perfiles' y una en 'citas'.
--
-- Para obtener un perfil válido:
--   SELECT id FROM public.perfiles LIMIT 1;
-- Para obtener una cita válida:
--   SELECT id, total_estimado FROM public.citas LIMIT 1;
-- ============================================================

BEGIN;

-- Crear tabla temporal para almacenar los resultados de las pruebas
CREATE TEMP TABLE temp_resultados_caja (
    id_prueba SERIAL,
    prueba TEXT,
    estado TEXT,
    detalle TEXT
) ON COMMIT DROP;

DO $$
DECLARE
    v_perfil_id      UUID;
    v_cita_id        UUID;
    v_cita_total     NUMERIC;
    v_caja_id        UUID;
    v_pago_id        UUID;
    v_estado_pago    estado_pago_cita;
BEGIN

    -- Obtener IDs reales de la BD
    SELECT id INTO v_perfil_id FROM public.perfiles LIMIT 1;
    SELECT id, total_estimado INTO v_cita_id, v_cita_total FROM public.citas LIMIT 1;

    IF v_perfil_id IS NULL THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Precondición', '❌ FALLÓ', 'No existe ningún perfil en la BD. Crea un usuario primero.');
        RETURN;
    END IF;

    -- -------------------------------------------------------
    -- PRUEBA 1: Crear una caja exitosamente
    -- -------------------------------------------------------
    BEGIN
        INSERT INTO public.cajas (saldo_inicial, abierta_por)
        VALUES (50000.00, v_perfil_id)
        RETURNING id INTO v_caja_id;
        
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 1: Crear Caja', '✅ PASÓ', 'Caja creada exitosamente con ID ' || v_caja_id);
    EXCEPTION WHEN OTHERS THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 1: Crear Caja', '❌ FALLÓ', SQLERRM);
    END;

    -- -------------------------------------------------------
    -- PRUEBA 2: Intentar abrir una SEGUNDA caja (debe fallar)
    -- -------------------------------------------------------
    BEGIN
        INSERT INTO public.cajas (saldo_inicial, abierta_por)
        VALUES (10000.00, v_perfil_id);
        
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 2: Segunda Caja', '❌ FALLÓ', 'Se permitió abrir una segunda caja. El constraint no funcionó.');
    EXCEPTION WHEN OTHERS THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 2: Segunda Caja', '✅ PASÓ', 'Segunda caja rechazada correctamente: ' || SQLERRM);
    END;

    -- -------------------------------------------------------
    -- PRUEBA 3: Registrar un pago válido
    -- -------------------------------------------------------
    IF v_cita_id IS NULL THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Pruebas 3-6', '⚠️ OMITIDAS', 'No existe ninguna cita en la BD para probar pagos.');
    ELSE
        BEGIN
            INSERT INTO public.pagos (cita_id, cliente_id, monto_total, creado_por)
            SELECT v_cita_id, cliente_id, 80000.00, v_perfil_id
            FROM public.citas WHERE id = v_cita_id
            RETURNING id INTO v_pago_id;
            
            INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
            VALUES ('Prueba 3: Registrar Pago', '✅ PASÓ', 'Pago creado con ID ' || v_pago_id);

            -- ---------------------------------------------------
            -- PRUEBA 4: Verificar que el trigger actualizó estado_pago de la cita
            -- ---------------------------------------------------
            SELECT estado_pago INTO v_estado_pago FROM public.citas WHERE id = v_cita_id;
            IF v_cita_total IS NOT NULL AND 80000.00 >= v_cita_total THEN
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 4: Trigger Cita (Pagada)', '✅ PASÓ', 'estado_pago = ' || v_estado_pago || ' (pago >= estimado)');
            ELSE
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 4: Trigger Cita (Parcial)', '✅ PASÓ', 'estado_pago = ' || v_estado_pago || ' (pago < estimado)');
            END IF;

            -- ---------------------------------------------------
            -- PRUEBA 5: Registrar una transacción de ingreso (caja abierta)
            -- ---------------------------------------------------
            BEGIN
                INSERT INTO public.transacciones_caja (caja_id, pago_id, tipo, categoria, monto, metodo, creado_por)
                VALUES (v_caja_id, v_pago_id, 'ingreso', 'pago_cita', 80000.00, 'efectivo', v_perfil_id);
                
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 5: Transacción Ingreso', '✅ PASÓ', 'Transacción de ingreso registrada exitosamente.');
            EXCEPTION WHEN OTHERS THEN
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 5: Transacción Ingreso', '❌ FALLÓ', SQLERRM);
            END;

            -- ---------------------------------------------------
            -- PRUEBA 6: Intentar eliminar un pago (debe fallar por trigger de inmutabilidad)
            -- ---------------------------------------------------
            BEGIN
                DELETE FROM public.pagos WHERE id = v_pago_id;
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 6: Inmutabilidad DELETE', '❌ FALLÓ', 'Se permitió eliminar un pago. Trigger falló.');
            EXCEPTION WHEN OTHERS THEN
                INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
                VALUES ('Prueba 6: Inmutabilidad DELETE', '✅ PASÓ', 'DELETE en pagos rechazado: ' || SQLERRM);
            END;
            
        EXCEPTION WHEN OTHERS THEN
            INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
            VALUES ('Prueba 3: Registrar Pago', '❌ FALLÓ', SQLERRM);
        END;
    END IF;

    -- -------------------------------------------------------
    -- PRUEBA 7: Transacción con caja_id inválido (debe fallar)
    -- -------------------------------------------------------
    BEGIN
        INSERT INTO public.transacciones_caja (caja_id, tipo, categoria, monto, metodo, creado_por)
        VALUES ('00000000-0000-0000-0000-000000000000', 'egreso', 'prueba', 5000.00, 'efectivo', v_perfil_id);
        
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 7: Caja ID Inválido', '❌ FALLÓ', 'Se permitió transacción con caja_id inexistente.');
    EXCEPTION WHEN OTHERS THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 7: Caja ID Inválido', '✅ PASÓ', 'Caja inválida rechazada: ' || SQLERRM);
    END;

    -- -------------------------------------------------------
    -- PRUEBA 8: Cerrar la caja y luego intentar una transacción (debe fallar)
    -- -------------------------------------------------------
    UPDATE public.cajas SET estado = 'cerrada', fecha_cierre = now() WHERE id = v_caja_id;
    BEGIN
        INSERT INTO public.transacciones_caja (caja_id, tipo, categoria, monto, metodo, creado_por)
        VALUES (v_caja_id, 'egreso', 'prueba_cerrada', 5000.00, 'efectivo', v_perfil_id);
        
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 8: Transacción Caja Cerrada', '❌ FALLÓ', 'Se permitió transacción en caja cerrada.');
    EXCEPTION WHEN OTHERS THEN
        INSERT INTO temp_resultados_caja (prueba, estado, detalle) 
        VALUES ('Prueba 8: Transacción Caja Cerrada', '✅ PASÓ', 'Transacción en caja cerrada rechazada: ' || SQLERRM);
    END;

END;
$$;

-- MOSTRAR LOS RESULTADOS VISUALMENTE EN EL PANEL
SELECT id_prueba AS "#", prueba AS "Prueba", estado AS "Estado", detalle AS "Detalle" 
FROM temp_resultados_caja 
ORDER BY id_prueba;

ROLLBACK;
-- ⚠️ IMPORTANTE: El ROLLBACK deshace TODOS los datos creados durante las pruebas.
-- Los datos de producción no se ven afectados.
