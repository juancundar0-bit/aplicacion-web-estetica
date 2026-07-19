import { PaginaInicioSesion } from './paginas/PaginaInicioSesion';
import { PaginaRecuperarContrasena } from './paginas/PaginaRecuperarContrasena';

export const rutasAutenticacion = [
  {
    path: 'iniciar-sesion',
    element: <PaginaInicioSesion />
  },
  {
    path: 'recuperar-contrasena',
    element: <PaginaRecuperarContrasena />
  }
];
