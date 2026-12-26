import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NegocioService } from '../../app/core/services/negocio.service';
import { WHATSAPP_DESARROLLADOR } from '../contacto-desarrollador';

@Component({
  selector: 'app-pie-demo',
  template: `
    @if (enlace) {
      <a class="btn btn--accent" [href]="enlace" target="_blank" rel="noopener">
        Quiero uno para mi negocio<span class="sr-only"> (abre WhatsApp en otra pestaña)</span>
      </a>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PieDemoComponent {
  private readonly nombre = inject(NegocioService).ficha().nombre;
  private readonly mensaje = `Hola, vi la demostración de ${this.nombre} y quiero algo así para mi negocio.`;
  protected readonly enlace =
    WHATSAPP_DESARROLLADOR &&
    `https://wa.me/${WHATSAPP_DESARROLLADOR}?text=${encodeURIComponent(this.mensaje)}`;
}
