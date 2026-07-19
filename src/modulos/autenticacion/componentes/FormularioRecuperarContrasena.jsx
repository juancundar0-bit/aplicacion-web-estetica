import { useState } from 'react';
import { Mail } from '@/tema/vanessa/iconos';
import { Input } from '@/componentes/ui/Input';
import { Boton } from '@/componentes/ui/Boton';
import { Toast } from '@/componentes/ui/Toast';
import { usarAutenticacion } from '@/ganchos/usarAutenticacion';
import { validarCorreo } from '../validaciones/autenticacion';

export const FormularioRecuperarContrasena = () => {
  const { recuperarContrasena } = usarAutenticacion();
  const [correo, setCorreo] = useState('');
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setError('');
    setMensaje('');

    if (enviado) return; // Evitar envíos múltiples si ya tuvo éxito

    const errorValidacion = validarCorreo(correo);
    if (errorValidacion) {
      setError(errorValidacion);
      return;
    }

    setCargando(true);

    try {
      const { error: err } = await recuperarContrasena(correo);
      if (err) throw err;
      
      setEnviado(true);
      setMensaje('Se ha enviado un enlace de recuperación a tu correo electrónico.');
    } catch (err) {
      setError('Ocurrió un error al intentar enviar el correo de recuperación.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="w-full" noValidate>
      <Toast 
        mensaje={error || mensaje} 
        visible={!!(error || mensaje)} 
        tipo={error ? 'error' : 'exito'} 
      />

      <div className="flex flex-col gap-5">
        <Input
          id="correo"
          label="Correo Electrónico"
          tipo="email"
          placeholder="admin@vanessaspa.com"
          icono={Mail}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
          error={error}
          autoComplete="email"
          disabled={cargando || enviado}
        />

        <Boton
          tipo="submit"
          variante="principal"
          cargando={cargando}
          deshabilitado={enviado}
          claseExtra="mt-2 w-full"
        >
          {enviado ? 'Enlace Enviado' : 'Recuperar Contraseña'}
        </Boton>
      </div>
    </form>
  );
};

export default FormularioRecuperarContrasena;
