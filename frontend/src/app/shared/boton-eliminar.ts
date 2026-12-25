import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';

/**
 * Botón de eliminar en dos pasos: el primer clic pide confirmación en el mismo lugar
 * (sin ventanas emergentes del navegador) y el segundo emite `confirmado`.
 */
@Component({
  selector: 'app-boton-eliminar',
  template: `
    @if (preguntando()) {
      <span class="confirmar" role="group" [attr.aria-label]="'Confirmar: eliminar ' + que()">
        <button type="button" class="btn btn--peligro" (click)="confirmar()">Sí, eliminar</button>
        <button type="button" class="btn" (click)="preguntando.set(false)">Cancelar</button>
      </span>
    } @else {
      <button type="button" class="btn" [attr.aria-label]="'Eliminar ' + que()" (click)="preguntando.set(true)">Eliminar</button>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BotonEliminarComponent {
  /** Qué se elimina, para lectores de pantalla ("la reserva de Ana"). */
  readonly que = input.required<string>();
  readonly confirmado = output<void>();
  protected readonly preguntando = signal(false);

  protected confirmar(): void {
    this.preguntando.set(false);
    this.confirmado.emit();
  }
}
