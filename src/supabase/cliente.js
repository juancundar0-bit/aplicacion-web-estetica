import { createClient } from '@supabase/supabase-js';
import { entorno } from '@/configuracion/entorno';

// Crear el cliente de Supabase usando las variables de entorno centralizadas
// Si no están definidas, se crea un dummy (el error ya fue reportado en entorno.js)
export const clienteSupabase = entorno.supabaseUrl && entorno.supabaseAnonKey
  ? createClient(entorno.supabaseUrl, entorno.supabaseAnonKey)
  : null;
