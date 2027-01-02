/** Fecha local en formato AAAA-MM-DD, el mismo de la API y de los campos de fecha. */
export function fechaIso(fecha = new Date()): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

/** Límites de una cita. Son los mismos de backend/src/validators/reservas.validator.js. */
export const MESES_CITA = 6;
export const HORA_CITA = { min: '06:00', max: '20:00' } as const;

/** Último día en que se puede reservar, contando desde hoy. */
export function ultimaFechaCita(hoy = new Date()): string {
  return fechaIso(new Date(hoy.getFullYear(), hoy.getMonth() + MESES_CITA, hoy.getDate()));
}

const PARTES = new Intl.DateTimeFormat('es-CO', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "dom 3 ene, 10:00" a partir de AAAA-MM-DD y HH:MM[:SS]. El año sale solo si no es el actual. */
export function textoCita(fecha: string, hora?: string | null, hoy = new Date()): string {
  const dia = new Date(`${fecha.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(dia.getTime())) return fecha;
  const partes = PARTES.formatToParts(dia);
  const parte = (tipo: string) =>
    partes.find((p) => p.type === tipo)?.value.replace('.', '') ?? '';
  const anio = dia.getUTCFullYear() === hoy.getFullYear() ? '' : ` ${dia.getUTCFullYear()}`;
  const texto = `${parte('weekday')} ${parte('day')} ${parte('month')}${anio}`;
  return hora ? `${texto}, ${hora.slice(0, 5)}` : texto;
}
