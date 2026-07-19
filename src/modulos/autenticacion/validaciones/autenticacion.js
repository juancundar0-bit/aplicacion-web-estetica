export const validarCorreo = (correo) => {
  if (!correo) return 'El correo electrónico es obligatorio.';
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!regex.test(correo)) return 'El formato del correo no es válido.';
  return null;
};

export const validarContrasena = (contrasena) => {
  if (!contrasena) return 'La contraseña es obligatoria.';
  if (contrasena.length < 6) return 'La contraseña debe tener al menos 6 caracteres.';
  return null;
};

export const validarFormularioInicioSesion = (correo, contrasena) => {
  const errores = {};
  
  const errorCorreo = validarCorreo(correo);
  if (errorCorreo) errores.correo = errorCorreo;

  const errorContrasena = validarContrasena(contrasena);
  if (errorContrasena) errores.contrasena = errorContrasena;

  return errores;
};
