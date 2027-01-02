import { ChangeDetectionStrategy, Component } from '@angular/core';

/** Plano inventado para las muestras sin dirección real. No representa ningún lugar. */
@Component({
  selector: 'app-croquis',
  templateUrl: './croquis.html',
  styleUrl: './croquis.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CroquisComponent {}
