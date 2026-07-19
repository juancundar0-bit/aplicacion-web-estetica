import { useState, useEffect } from 'react';
import { ContextoAutenticacion } from '@/contexto/ContextoAutenticacion';
import { 
  obtenerSesion, 
  escucharCambiosAuth, 
  iniciarSesion as iniciarSesionSupabase, 
  cerrarSesion as cerrarSesionSupabase,
  recuperarContrasena as recuperarContrasenaSupabase
} from '@/supabase/autenticacion';

export const ProveedorAutenticacion = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [sesion, setSesion] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let desuscribir = () => {};

    const inicializarAuth = async () => {
      try {
        const { data: { session } } = await obtenerSesion();
        setSesion(session);
        setUsuario(session?.user ?? null);
      } catch (error) {
        console.error('Error obteniendo la sesión inicial:', error);
      } finally {
        setCargando(false);
      }

      const { data: listener } = escucharCambiosAuth((event, session) => {
        setSesion(session);
        setUsuario(session?.user ?? null);
        setCargando(false);
      });

      if (listener?.subscription) {
        desuscribir = listener.subscription.unsubscribe;
      }
    };

    inicializarAuth();

    return () => {
      desuscribir();
    };
  }, []);

  const iniciarSesion = async (correo, contrasena) => {
    return await iniciarSesionSupabase(correo, contrasena);
  };

  const cerrarSesion = async () => {
    return await cerrarSesionSupabase();
  };

  const recuperarContrasena = async (correo) => {
    return await recuperarContrasenaSupabase(correo);
  };

  const valorContexto = {
    usuario,
    sesion,
    cargando,
    iniciarSesion,
    cerrarSesion,
    recuperarContrasena
  };

  return (
    <ContextoAutenticacion.Provider value={valorContexto}>
      {children}
    </ContextoAutenticacion.Provider>
  );
};
