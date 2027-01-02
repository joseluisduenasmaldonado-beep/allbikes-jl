import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { mensajeDeError } from '../../core/models/api.model';
import { ContactoService } from '../../core/services/contacto.service';
import { VERSION } from '../../core/services/version.token';
import { enfocarPrimerError } from '../../core/utils/formulario';

@Component({
  selector: 'app-contacto',
  imports: [NgComponentOutlet, ReactiveFormsModule],
  templateUrl: './contacto.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactoComponent {
  private readonly api = inject(ContactoService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly avisoVersion = inject(VERSION).piezas.avisoFormulario ?? null;
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    message: ['', [Validators.required, Validators.maxLength(2000)]],
  });

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected enviar(): void {
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.aviso.set({ tipo: 'error', texto: 'Completa todos los campos.' });
      enfocarPrimerError(this.form, this.elemento);
      return;
    }

    this.enviando.set(true);
    this.api.enviar(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.aviso.set({ tipo: 'ok', texto: 'Mensaje enviado. Gracias por contactarnos.' });
        this.form.reset();
      },
      error: (err: unknown) => {
        this.enviando.set(false);
        this.aviso.set({ tipo: 'error', texto: mensajeDeError(err, 'No se pudo enviar el mensaje. Intenta de nuevo.') });
      },
    });
  }
}
