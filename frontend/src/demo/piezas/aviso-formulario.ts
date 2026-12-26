import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { AccesoDemo } from '../acceso-demo';

@Component({
  selector: 'app-aviso-formulario-demo',
  template: `
    @if (enviado()) {
      <p class="aviso" role="status">
        Esto es una demostración: ningún negocio recibió tus datos, solo quedaron en este navegador.
        <button
          type="button"
          class="btn btn--accent"
          (click)="acceso.entrar('/admin/' + seccion())"
        >
          Verlo en el panel
        </button>
      </p>
    } @else {
      <p class="aviso muted">Demostración: usa datos inventados. No se envían a nadie.</p>
    }
  `,
  styles: `
    .aviso {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;
      margin: 0.75rem 0 0;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AvisoFormularioDemoComponent {
  protected readonly acceso = inject(AccesoDemo);
  readonly enviado = input(false);
  readonly seccion = input<'reservas' | 'mensajes'>('reservas');
}
