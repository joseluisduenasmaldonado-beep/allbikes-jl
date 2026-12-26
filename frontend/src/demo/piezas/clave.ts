import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CLAVE_NO_DISPONIBLE } from '../api-demo';

@Component({
  selector: 'app-clave-demo',
  template: '<p>{{ texto }}</p>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClaveDemoComponent {
  protected readonly texto = CLAVE_NO_DISPONIBLE;
}
