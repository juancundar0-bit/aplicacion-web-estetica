export const Footer = () => {
  return (
    <footer className="border-t border-[var(--color-bordes)] px-6 py-4 text-center text-xs text-[var(--color-texto-secundario)]">
      &copy; {new Date().getFullYear()} Vanessa Spa. Todos los derechos reservados.
    </footer>
  );
};

export default Footer;
