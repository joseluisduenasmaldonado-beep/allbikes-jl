export type EstadoReserva = 'pendiente' | 'confirmada' | 'completada' | 'cancelada';

/** Reserva tal como la devuelve GET /api/reservas. */
export interface Reserva {
  id: number;
  name: string;
  phone: string;
  email: string;
  /** AAAA-MM-DD */
  date: string;
  /** HH:MM:SS o null */
  time: string | null;
  notes: string | null;
  estado: EstadoReserva;
  services: string[];
  created_at: string;
}

/** Datos que envía el formulario para crear una reserva. */
export interface NuevaReserva {
  name: string;
  phone: string;
  email: string;
  services: string[];
  date: string;
  time: string;
  notes: string;
}
