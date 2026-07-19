import { useContext } from 'react';
import { ContextoAutenticacion } from '@/contexto/ContextoAutenticacion';

export const usarAutenticacion = () => {
  const contexto = useContext(ContextoAutenticacion);
  if (!contexto) {
    throw new Error('usarAutenticacion debe usarse dentro de un ProveedorAutenticacion');
  }
  return contexto;
};
