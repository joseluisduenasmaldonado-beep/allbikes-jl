import { HttpErrorResponse } from '@angular/common/http';

export interface CreadoResponse {
  id: number;
  message: string;
}

/** Extrae el mensaje de error que envía el backend ({ error: string }) o usa uno por defecto. */
export function mensajeDeError(err: unknown, porDefecto: string): string {
  if (err instanceof HttpErrorResponse && typeof err.error?.error === 'string') {
    return err.error.error;
  }
  return porDefecto;
}
