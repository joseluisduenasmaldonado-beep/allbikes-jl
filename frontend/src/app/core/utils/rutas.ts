/** Solo se vuelve a rutas internas del panel (evita redirecciones abiertas a otros sitios). */
export function destinoSeguro(volver: string | undefined): string {
  return volver && /^\/admin(\/|$|\?)/.test(volver) && !volver.startsWith('/admin/entrar')
    ? volver
    : '/admin';
}
