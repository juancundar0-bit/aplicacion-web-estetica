import { clienteSupabase } from './cliente';

/**
 * Capa pura de comunicación con Supabase Auth.
 * No contiene lógica de negocio.
 */

export const iniciarSesion = async (correo, contrasena) => {
  if (!clienteSupabase) throw new Error('Cliente de Supabase no inicializado');
  return await clienteSupabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  });
};

export const cerrarSesion = async () => {
  if (!clienteSupabase) throw new Error('Cliente de Supabase no inicializado');
  return await clienteSupabase.auth.signOut();
};

export const recuperarContrasena = async (correo) => {
  if (!clienteSupabase) throw new Error('Cliente de Supabase no inicializado');
  return await clienteSupabase.auth.resetPasswordForEmail(correo);
};

export const obtenerSesion = async () => {
  if (!clienteSupabase) throw new Error('Cliente de Supabase no inicializado');
  return await clienteSupabase.auth.getSession();
};

export const escucharCambiosAuth = (callback) => {
  if (!clienteSupabase) {
    console.error('Cliente de Supabase no inicializado. No se pueden escuchar cambios de Auth.');
    return { data: { subscription: { unsubscribe: () => {} } } };
  }
  return clienteSupabase.auth.onAuthStateChange(callback);
};
