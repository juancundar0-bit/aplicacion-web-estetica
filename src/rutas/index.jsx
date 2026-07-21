import { Routes, Route } from 'react-router-dom';
import { RutaProtegida } from '@/middleware/RutaProtegida';
import { RutaPublica } from '@/middleware/RutaPublica';
import { LayoutAutenticacion } from '@/layouts/LayoutAutenticacion';
import { LayoutPrincipal } from '@/layouts/LayoutPrincipal';
import { rutasAutenticacion } from '@/modulos/autenticacion';
import { Pagina404 } from '@/errores/Pagina404';

// Placeholders de módulos
import { PaginaDashboard } from '@/modulos/dashboard/paginas/PaginaDashboard';
import { PaginaClientes } from '@/modulos/clientes/paginas/PaginaClientes';
import { PaginaNuevoCliente } from '@/modulos/clientes/paginas/PaginaNuevoCliente';
import { PaginaEditarCliente } from '@/modulos/clientes/paginas/PaginaEditarCliente';
import { PaginaDetalleCliente } from '@/modulos/clientes/paginas/PaginaDetalleCliente';
import { PaginaAgenda } from '@/modulos/agendamiento/paginas/PaginaAgenda';
import { PaginaCaja } from '@/modulos/caja/paginas/PaginaCaja';
import { PaginaFacturacion } from '@/modulos/facturacion/paginas/PaginaFacturacion';
import { PaginaConfiguracion } from '@/modulos/configuracion/paginas/PaginaConfiguracion';
import { PaginaServicios } from '@/modulos/agendamiento/paginas/PaginaServicios';
import { PaginaTrabajadores } from '@/modulos/trabajadores/paginas/PaginaTrabajadores';

export const Enrutador = () => {
  return (
    <Routes>
      {/* Rutas Públicas (Autenticación) */}
      <Route element={<RutaPublica />}>
        <Route element={<LayoutAutenticacion />}>
          {rutasAutenticacion.map((ruta) => (
            <Route
              key={ruta.path}
              path={ruta.path}
              element={ruta.element}
            />
          ))}
        </Route>
      </Route>

      {/* Rutas Privadas (Layout Principal) */}
      <Route element={<RutaProtegida />}>
        <Route element={<LayoutPrincipal />}>
          <Route path="/" element={<PaginaDashboard />} />
          <Route path="/clientes">
            <Route index element={<PaginaClientes />} />
            <Route path="nuevo" element={<PaginaNuevoCliente />} />
            <Route path=":id" element={<PaginaDetalleCliente />} />
            <Route path=":id/editar" element={<PaginaEditarCliente />} />
          </Route>
          <Route path="/trabajadores" element={<PaginaTrabajadores />} />
          <Route path="/agenda" element={<PaginaAgenda />} />
          <Route path="/servicios" element={<PaginaServicios />} />
          <Route path="/caja" element={<PaginaCaja />} />
          <Route path="/facturacion" element={<PaginaFacturacion />} />
          <Route path="/configuracion" element={<PaginaConfiguracion />} />
        </Route>
      </Route>

      {/* Ruta 404 global */}
      <Route path="*" element={<Pagina404 />} />
    </Routes>
  );
};

export default Enrutador;
