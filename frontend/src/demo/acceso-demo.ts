import { Injectable, InjectionToken, inject } from '@angular/core';
import { Router } from '@angular/router';
import { SesionService } from '../app/core/services/sesion.service';
import { AlmacenDemo } from './almacen-demo';
import { MarcaDemo } from './marca-demo';

export const RECARGAR = new InjectionToken<() => void>('Recargar la página', {
  providedIn: 'root',
  factory: () => () => location.reload(),
});

@Injectable({ providedIn: 'root' })
export class AccesoDemo {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly almacen = inject(AlmacenDemo);
  private readonly marca = inject(MarcaDemo);
  private readonly recargar = inject(RECARGAR);

  /** Entra al panel sin pedir datos. */
  entrar(destino = '/admin'): void {
    if (this.sesion.activa()) {
      void this.router.navigateByUrl(destino);
      return;
    }
    this.sesion.entrar('', '').subscribe(() => void this.router.navigateByUrl(destino));
  }

  /** Vuelve a los datos y la marca iniciales, y recarga para que todas las pantallas los muestren. */
  reiniciar(): void {
    this.almacen.reiniciar();
    this.marca.quitar();
    this.recargar();
  }
}
