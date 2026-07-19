import { Link } from 'react-router-dom';
import { ArrowLeft } from '@/tema/vanessa/iconos';
import { FormularioRecuperarContrasena } from '../componentes/FormularioRecuperarContrasena';

export const PaginaRecuperarContrasena = () => {
  return (
    <section className="flex flex-col items-center">
      <div className="mb-6 w-full text-center">
        <h2 className="text-2xl font-semibold tracking-tight text-[var(--color-texto-principal)]">
          Recuperar Contraseña
        </h2>
        <p className="mt-2 text-sm text-[var(--color-texto-secundario)]">
          Ingresa tu correo y te enviaremos las instrucciones
        </p>
      </div>

      <FormularioRecuperarContrasena />

      <div className="mt-6 w-full text-center">
        <Link 
          to="/iniciar-sesion" 
          className="inline-flex items-center justify-center gap-2 text-sm font-medium text-[var(--color-texto-secundario)] transition-colors hover:text-[var(--color-principal)] focus:outline-none focus:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Volver al inicio de sesión</span>
        </Link>
      </div>
    </section>
  );
};

export default PaginaRecuperarContrasena;
