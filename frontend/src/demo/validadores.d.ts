/**
 * Tipos de los validadores del backend. La demo importa los mismos archivos (son funciones puras,
 * sin dependencias) para responder con las reglas y los mensajes del servidor.
 */
declare module '*/reservas.validator' {
  export function validarReserva(datos: object): string | null;
  export function validarEstadoReserva(estado: unknown): string | null;
}
declare module '*/contacto.validator' {
  export function validarContacto(datos: object): string | null;
}
declare module '*/clientes.validator' {
  export function validarCliente(datos: object): string | null;
}
declare module '*/bicicletas.validator' {
  export function validarBicicleta(datos: object): string | null;
}
declare module '*/ordenes.validator' {
  export function validarOrden(datos: object): string | null;
  export function validarEstadoOrden(estado: unknown): string | null;
}
