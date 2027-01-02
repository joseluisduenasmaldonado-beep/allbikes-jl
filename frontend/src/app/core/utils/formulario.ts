import { FormGroup } from '@angular/forms';

/** Lleva el foco al primer campo con error, en el orden en que se declaró el formulario. */
export function enfocarPrimerError(form: FormGroup, contenedor: HTMLElement): void {
  const campo = Object.keys(form.controls).find((nombre) => form.controls[nombre].invalid);
  if (!campo) return;
  contenedor
    .querySelector<HTMLElement>(`[formControlName="${campo}"], [data-campo="${campo}"] input`)
    ?.focus();
}
