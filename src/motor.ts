// El motor de búsqueda de las dos listas. Va en un solo archivo: por separado compartirían otro, que el navegador
// tendría que pedir después.
import * as casos from './casos-motor'
import * as registro from './registro-motor'

export const { actualizar, navegarEnlace, alVolver } =
  location.pathname === '/no-verificadas/' ? casos : registro
