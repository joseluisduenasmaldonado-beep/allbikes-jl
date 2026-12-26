/** Fecha local en formato AAAA-MM-DD, el mismo de la API y de los campos de fecha. */
export function fechaIso(fecha = new Date()): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}
