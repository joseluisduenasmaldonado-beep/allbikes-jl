import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PiezaBicicleta } from '../../../negocio/negocio.model';
import { BicicletaComponent } from './bicicleta';

/** Parte del dibujo que se ve de cerca: x, y, ancho y alto. */
const ENCUADRES: Record<PiezaBicicleta, string> = {
  frenos: '520 280 160 160',
  llantas: '462 222 276 276',
  cambios: '150 292 160 160',
  transmision: '196 272 240 240',
  completa: '70 -45 680 680',
};

/** Detalle de la bicicleta con la pieza que atiende un servicio. Es decorativo. */
@Component({
  selector: 'app-detalle-pieza',
  imports: [BicicletaComponent],
  template: `
    <svg [attr.viewBox]="encuadre()" aria-hidden="true">
      <svg:g app-bicicleta [pieza]="pieza()" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
    svg {
      display: block;
      width: 100%;
      aspect-ratio: 1;
      background: var(--surface);
      border-radius: 50%;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetallePiezaComponent {
  readonly pieza = input.required<PiezaBicicleta>();
  protected readonly encuadre = computed(() => ENCUADRES[this.pieza()]);
}
