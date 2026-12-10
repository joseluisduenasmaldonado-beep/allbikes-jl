import { Injectable, signal } from '@angular/core';

/**
 * Comunica la tarjeta de servicio pulsada al formulario de reservas.
 * Se guarda un objeto nuevo en cada selección para que pulsar dos veces
 * el mismo servicio también dispare el efecto.
 */
@Injectable({ providedIn: 'root' })
export class ServicioSeleccionadoService {
  private readonly _seleccion = signal<{ nombre: string } | null>(null);
  readonly seleccion = this._seleccion.asReadonly();

  seleccionar(nombre: string): void {
    this._seleccion.set({ nombre });
  }
}
