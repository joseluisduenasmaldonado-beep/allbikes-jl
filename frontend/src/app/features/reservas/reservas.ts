import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { mensajeDeError } from '../../core/models/api.model';
import { DuracionPipe, PesosPipe } from '../../core/pipes/formato.pipes';
import { NegocioService } from '../../core/services/negocio.service';
import { ReservasService } from '../../core/services/reservas.service';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { VERSION } from '../../core/services/version.token';
import { fechaIso } from '../../core/utils/fecha';

interface Aviso {
  tipo: 'ok' | 'error';
  texto: string;
}

function alMenosUno(control: AbstractControl<string[]>): ValidationErrors | null {
  return control.value.length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-reservas',
  imports: [NgComponentOutlet, ReactiveFormsModule, PesosPipe, DuracionPipe],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservasComponent {
  private readonly api = inject(ReservasService);
  private readonly seleccionado = inject(ServicioSeleccionadoService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly ficha = inject(NegocioService).ficha;
  protected readonly fechaMinima = fechaIso();
  protected readonly avisoVersion = inject(VERSION).piezas.avisoFormulario ?? null;
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<Aviso | null>(null);

  protected readonly form = this.fb.group({
    services: this.fb.control<string[]>([], alMenosUno),
    date: ['', Validators.required],
    time: [''],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    notes: ['', Validators.maxLength(1000)],
  });

  private readonly elegidos = toSignal(this.form.controls.services.valueChanges, {
    initialValue: [],
  });

  /** Suma de lo elegido. Si a algún servicio le falta un dato, ese total no se muestra. */
  protected readonly estimado = computed(() => {
    const elegidos = this.elegidos();
    const servicios = this.ficha().servicios.filter((s) => elegidos.includes(s.nombre));
    const sumar = (campo: 'desde' | 'minutos') =>
      servicios.every((s) => s[campo]) ? servicios.reduce((n, s) => n + s[campo]!, 0) : 0;
    return { desde: sumar('desde'), minutos: sumar('minutos') };
  });

  constructor() {
    // Al pulsar una tarjeta de servicio, se marca ese servicio en el formulario.
    effect(() => {
      const seleccion = this.seleccionado.seleccion();
      if (seleccion) this.marcarServicio(seleccion.nombre, true);
    });
  }

  protected estaMarcado(nombre: string): boolean {
    return this.form.controls.services.value.includes(nombre);
  }

  protected marcarServicio(nombre: string, marcado: boolean): void {
    const control = this.form.controls.services;
    const actuales = control.value.filter((s) => s !== nombre);
    control.setValue(marcado ? [...actuales, nombre] : actuales);
    control.markAsTouched();
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected enviar(): void {
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.aviso.set({ tipo: 'error', texto: 'Revisa los campos marcados.' });
      return;
    }

    this.enviando.set(true);
    this.api.crear(this.form.getRawValue()).subscribe({
      next: () => {
        this.enviando.set(false);
        this.aviso.set({ tipo: 'ok', texto: 'Reserva registrada. Te contactaremos pronto.' });
        this.form.reset();
      },
      error: (err: unknown) => {
        this.enviando.set(false);
        this.aviso.set({
          tipo: 'error',
          texto: mensajeDeError(err, 'No se pudo registrar la reserva. Intenta de nuevo.'),
        });
      },
    });
  }
}
