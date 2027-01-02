import { Orden } from '../models/admin.model';
import { Reserva } from '../models/reserva.model';

export interface Resumen {
  /** Citas de hoy que siguen en pie, por hora; las que no tienen hora van al final. */
  hoy: Reserva[];
  /** Reservas pendientes desde hoy, la más próxima primero. */
  porConfirmar: Reserva[];
  enProceso: Orden[];
  listas: Orden[];
}

/** Fecha y hora para ordenar; las citas sin hora van al final del día. */
const momento = (r: Reserva) => `${r.date} ${r.time ?? '99'}`;

/** Separa las reservas: desde hoy, la más próxima primero; las pasadas, la más reciente primero. */
export function agendaDeReservas(reservas: readonly Reserva[], hoy: string) {
  const porMomento = [...reservas].sort((a, b) => momento(a).localeCompare(momento(b)));
  return {
    proximas: porMomento.filter((r) => r.date >= hoy),
    anteriores: porMomento.filter((r) => r.date < hoy).reverse(),
  };
}

/** Calcula el resumen con los listados que ya entrega la API. `hoy` va como AAAA-MM-DD. */
export function resumenDelDia(
  reservas: readonly Reserva[],
  ordenes: readonly Orden[],
  hoy: string,
): Resumen {
  const porMomento = [...reservas].sort((a, b) => momento(a).localeCompare(momento(b)));
  return {
    hoy: porMomento.filter((r) => r.date === hoy && r.estado !== 'cancelada'),
    porConfirmar: porMomento.filter((r) => r.date >= hoy && r.estado === 'pendiente'),
    enProceso: ordenes.filter((o) => o.estado === 'en_proceso'),
    listas: ordenes.filter((o) => o.estado === 'lista'),
  };
}
