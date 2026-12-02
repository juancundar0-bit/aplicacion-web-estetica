import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorInfo: null };
  }

  static getDerivedStateFromError(_error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error atrapado en ErrorBoundary:', error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen w-full flex-col items-center justify-center bg-[var(--color-fondo-principal)] p-4 text-[var(--color-texto-principal)]">
          <h1 className="mb-4 text-3xl font-bold text-[var(--color-error)]">Algo salió mal</h1>
          <p className="mb-4 text-[var(--color-texto-secundario)]">Ha ocurrido un error inesperado en la aplicación.</p>
          <button 
            onClick={() => window.location.reload()} 
            className="rounded bg-[var(--color-principal)] px-4 py-2 text-[var(--color-fondo-principal)] hover:bg-[var(--color-principal-oscuro)]"
          >
            Recargar Página
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
