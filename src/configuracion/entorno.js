/**
 * Configuración centralizada de variables de entorno.
 * Este archivo valida la existencia de las variables críticas.
 */

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    "Faltan variables de entorno de Supabase. " +
    "Por favor, configure VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en su archivo .env."
  );
}

export const entorno = {
  supabaseUrl: SUPABASE_URL,
  supabaseAnonKey: SUPABASE_ANON_KEY,
};
