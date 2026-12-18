import { EstadoReserva } from './reserva.model';

export type { EstadoReserva };

/** Usuario del panel tal como lo devuelve la API (sin datos sensibles). */
export interface Usuario {
  id: number;
  nombre: string;
  email: string;
}

/** Respuesta de POST /api/auth/login y /api/auth/cambiar-clave. */
export interface Sesion {
  token: string;
  /** Fecha ISO en la que caduca el token. */
  expira: string;
  usuario: Usuario;
}

export interface Acceso {
  id: number;
  email: string;
  ip: string | null;
  exito: number;
  motivo: string;
  created_at: string;
}

export interface MensajeRecibido {
  id: number;
  name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface Cliente {
  id: number;
  nombre: string;
  telefono: string;
  email: string | null;
  created_at: string;
}

export type DatosCliente = Pick<Cliente, 'nombre' | 'telefono'> & { email: string };

export interface Bicicleta {
  id: number;
  cliente_id: number;
  /** Nombre del cliente (viene del JOIN del listado). */
  cliente: string;
  marca: string;
  modelo: string | null;
  color: string | null;
  anio: number | null;
}

export interface DatosBicicleta {
  cliente_id: number;
  marca: string;
  modelo: string;
  color: string;
  anio: number | null;
}

export type EstadoOrden = 'recibida' | 'en_proceso' | 'lista' | 'entregada';

export const ESTADOS_ORDEN: readonly { valor: EstadoOrden; texto: string }[] = [
  { valor: 'recibida', texto: 'Recibida' },
  { valor: 'en_proceso', texto: 'En proceso' },
  { valor: 'lista', texto: 'Lista para entregar' },
  { valor: 'entregada', texto: 'Entregada' },
];

export const ESTADOS_RESERVA: readonly { valor: EstadoReserva; texto: string }[] = [
  { valor: 'pendiente', texto: 'Pendiente' },
  { valor: 'confirmada', texto: 'Confirmada' },
  { valor: 'completada', texto: 'Completada' },
  { valor: 'cancelada', texto: 'Cancelada' },
];

export interface Orden {
  id: number;
  bicicleta_id: number;
  descripcion: string;
  estado: EstadoOrden;
  /** DECIMAL de MySQL: llega como texto ("120000.00"). */
  total: string | number;
  fecha_ingreso: string;
  fecha_entrega: string | null;
  marca: string;
  modelo: string | null;
  cliente: string;
}

export interface DatosOrden {
  bicicleta_id: number;
  descripcion: string;
  estado: EstadoOrden;
  total: number;
}

export interface Mensaje {
  message: string;
}
