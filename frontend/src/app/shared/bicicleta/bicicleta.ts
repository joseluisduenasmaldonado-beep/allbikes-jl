import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PiezaBicicleta } from '../../../negocio/negocio.model';

const RADIOS = Array.from({ length: 20 }, (_, i) => i * 18);

/**
 * Bicicleta dibujada para este proyecto. Va dentro de un <svg> y ocupa de 85 a 735 de ancho y de
 * 95 a 495 de alto. Usa los colores de la marca; con `pieza`, solo esa parte los lleva.
 */
@Component({
  selector: 'g[app-bicicleta]',
  templateUrl: './bicicleta.svg',
  styleUrl: './bicicleta.css',
  host: { class: 'bicicleta', '[attr.data-pieza]': 'pieza()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BicicletaComponent {
  readonly pieza = input<PiezaBicicleta>();

  protected readonly radios = RADIOS;
  protected readonly ruedas = [220, 600];
}
