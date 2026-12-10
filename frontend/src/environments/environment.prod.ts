// Entorno de producción (ng build). Se asume que el backend se sirve en el
// mismo dominio bajo /api (proxy inverso). Cámbialo si se despliega aparte.
export const environment = {
  production: true,
  apiUrl: '/api',
};
