import { useState } from 'react';
import { Mail, Lock } from '@/tema/vanessa/iconos';
import { Input } from '@/componentes/ui/Input';
import { Boton } from '@/componentes/ui/Boton';
import { Toast } from '@/componentes/ui/Toast';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';
import { validarFormularioInicioSesion } from '../validaciones/autenticacion';
import { Link } from 'react-router-dom';

export const FormularioInicioSesion = () => {
  const { iniciarSesion } = usarAutenticacion();
  const [correo, setCorreo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [errores, setErrores] = useState({});
  const [errorGlobal, setErrorGlobal] = useState('');
  const [cargando, setCargando] = useState(false);

  // Seguridad: Bloqueo temporal tras intentos fallidos
  const [intentos, setIntentos] = useState(0);
  const [bloqueadoHasta, setBloqueadoHasta] = useState(null);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setErrorGlobal('');
    setErrores({});

    // Verificar bloqueo
    if (bloqueadoHasta && Date.now() < bloqueadoHasta) {
      setErrorGlobal(`Demasiados intentos. Inténtalo de nuevo en unos segundos.`);
      return;
    }

    const validaciones = validarFormularioInicioSesion(correo, contrasena);
    if (Object.keys(validaciones).length > 0) {
      setErrores(validaciones);
      return;
    }

    setCargando(true);

    try {
      const { error } = await iniciarSesion(correo, contrasena);
      if (error) {
        throw error;
      }
      // El redireccionamiento lo maneja el RutaPublica al detectar la sesión
    } catch (error) {
      const nuevosIntentos = intentos + 1;
      setIntentos(nuevosIntentos);
      
      if (nuevosIntentos >= 5) {
        setBloqueadoHasta(Date.now() + 30000); // Bloqueo de 30 segundos
        setErrorGlobal('Cuenta temporalmente bloqueada por seguridad. Inténtalo en 30 segundos.');
      } else {
        setErrorGlobal('Credenciales incorrectas. Verifica tu correo y contraseña.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="w-full" noValidate>
      <Toast mensaje={errorGlobal} visible={!!errorGlobal} tipo="error" />

      <div className="flex flex-col gap-5">
        <Input
          id="correo"
          label="Correo Electrónico"
          tipo="email"
          placeholder="admin@vanessaspa.com"
          icono={Mail}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          error={errores.correo}
          autoComplete="email"
          disabled={cargando || (bloqueadoHasta && Date.now() < bloqueadoHasta)}
        />

        <div>
          <Input
            id="contrasena"
            label="Contraseña"
            tipo="password"
            placeholder="••••••••"
            icono={Lock}
            value={contrasena}
            onChange={(e) => setContrasena(e.target.value)}
            error={errores.contrasena}
            autoComplete="current-password"
            disabled={cargando || (bloqueadoHasta && Date.now() < bloqueadoHasta)}
          />
          <div className="mt-2 flex justify-end">
            <Link 
              to="/recuperar-contrasena" 
              className="text-xs font-medium text-[var(--color-principal)] transition-colors hover:text-[var(--color-principal-oscuro)] focus:outline-none focus:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <Boton
          tipo="submit"
          variante="principal"
          cargando={cargando}
          deshabilitado={!!bloqueadoHasta && Date.now() < bloqueadoHasta}
          claseExtra="mt-2 w-full"
        >
          Iniciar Sesión
        </Boton>
      </div>
    </form>
  );
};

export default FormularioInicioSesion;
