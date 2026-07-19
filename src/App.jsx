import ErrorBoundary from '@/errores/ErrorBoundary';
import { ProveedorAutenticacion } from '@/proveedores/ProveedorAutenticacion';
import { Enrutador } from '@/rutas/index.jsx';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <ErrorBoundary>
      <ProveedorAutenticacion>
        <Enrutador />
        <Toaster 
          position="bottom-right"
          toastOptions={{
            style: {
              background: 'var(--color-tarjetas)',
              color: 'var(--color-texto-principal)',
              border: '1px solid var(--color-bordes)',
            }
          }}
        />
      </ProveedorAutenticacion>
    </ErrorBoundary>
  );
}

export default App;
