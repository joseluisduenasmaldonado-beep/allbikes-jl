import { ChangeDetectionStrategy, Component } from '@angular/core';
import { BicicletaComponent } from './bicicleta';

interface Frailejon {
  x: number;
  y: number;
  escala: number;
}

/** Portada cuando la ficha no trae una foto: páramo boyacense con frailejones y la bicicleta. */
@Component({
  selector: 'app-paisaje',
  imports: [BicicletaComponent],
  templateUrl: './paisaje.svg',
  styleUrl: './paisaje.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaisajeComponent {
  protected readonly hojas = [-80, -60, -40, -20, 0, 20, 40, 60, 80];
  protected readonly frailejones: readonly Frailejon[] = [
    { x: 70, y: 530, escala: 1.15 },
    { x: 452, y: 516, escala: 0.85 },
    { x: 556, y: 500, escala: 0.55 },
    { x: 1168, y: 524, escala: 1.05 },
  ];
}
