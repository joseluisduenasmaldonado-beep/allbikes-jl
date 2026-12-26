import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { AccesoDemo } from '../acceso-demo';

@Component({
  selector: 'app-entrada-demo',
  template: `
    <p>
      En la demostración entras sin correo ni contraseña. En la versión instalada cada persona tiene
      su usuario.
    </p>
    <button type="button" class="btn btn--accent" (click)="acceso.entrar(destino())">
      Entrar al panel de prueba
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntradaDemoComponent {
  protected readonly acceso = inject(AccesoDemo);
  readonly destino = input('/admin');
}
