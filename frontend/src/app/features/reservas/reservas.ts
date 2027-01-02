import { NgComponentOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { mensajeDeError } from '../../core/models/api.model';
import { CitaPipe, DuracionPipe, PesosPipe } from '../../core/pipes/formato.pipes';
import { NegocioService } from '../../core/services/negocio.service';
import { ReservasService } from '../../core/services/reservas.service';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { VERSION } from '../../core/services/version.token';
import {
  HORA_CITA,
  MESES_CITA,
  fechaIso,
  textoCita,
  ultimaFechaCita,
} from '../../core/utils/fecha';
import { enfocarPrimerError } from '../../core/utils/formulario';

interface Aviso {
  tipo: 'ok' | 'error';
  texto: string;
}

interface Cita {
  servicios: string[];
  fecha: string;
  hora: string;
}

/** El navegador permite escribir fuera de los límites de un campo de fecha u hora. */
function entre(min: string, max: string) {
  return ({ value }: AbstractControl<string>): ValidationErrors | null =>
    !value || (value >= min && value <= max) ? null : { rango: true };
}

function alMenosUno(control: AbstractControl<string[]>): ValidationErrors | null {
  return control.value.length > 0 ? null : { required: true };
}

@Component({
  selector: 'app-reservas',
  imports: [NgComponentOutlet, ReactiveFormsModule, CitaPipe, PesosPipe, DuracionPipe],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservasComponent {
  private readonly api = inject(ReservasService);
  private readonly seleccionado = inject(ServicioSeleccionadoService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly ficha = inject(NegocioService).ficha;
  protected readonly fechaMinima = fechaIso();
  protected readonly fechaMaxima = ultimaFechaCita();
  protected readonly horas = HORA_CITA;
  protected readonly meses = MESES_CITA;
  protected readonly avisoVersion = inject(VERSION).piezas.avisoFormulario ?? null;
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<Aviso | null>(null);

  protected readonly form = this.fb.group({
    services: this.fb.control<string[]>([], alMenosUno),
    date: ['', [Validators.required, entre(this.fechaMinima, this.fechaMaxima)]],
    time: ['', entre(HORA_CITA.min, HORA_CITA.max)],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    notes: ['', Validators.maxLength(1000)],
  });

  private readonly valores = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });
  /** Última reserva enviada: se muestra en el tiquete hasta que se empieza otra. */
  protected readonly registrada = signal<Cita | null>(null);
  protected readonly cita = computed<Cita>(() => {
    const { services = [], date = '', time = '' } = this.valores();
    return this.registrada() ?? { servicios: services, fecha: date, hora: time };
  });
  protected readonly elegidos = computed(() =>
    this.ficha().servicios.filter((s) => this.cita().servicios.includes(s.nombre)),
  );

  /** Suma de lo elegido. Si a algún servicio le falta un dato, ese total no se muestra. */
  protected readonly estimado = computed(() => {
    const servicios = this.elegidos();
    const sumar = (campo: 'desde' | 'minutos') =>
      servicios.every((s) => s[campo]) ? servicios.reduce((n, s) => n + s[campo]!, 0) : 0;
    return { desde: sumar('desde'), minutos: sumar('minutos') };
  });

  constructor() {
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.registrada.set(null));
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
      enfocarPrimerError(this.form, this.elemento);
      return;
    }

    this.enviando.set(true);
    const datos = this.form.getRawValue();
    this.api.crear(datos).subscribe({
      next: () => {
        this.enviando.set(false);
        this.aviso.set({
          tipo: 'ok',
          texto: `Reserva registrada para el ${textoCita(datos.date, datos.time)}. Te contactaremos para confirmarla.`,
        });
        this.form.reset();
        // Después de limpiar: los cambios del formulario borran la cita anterior.
        this.registrada.set({ servicios: datos.services, fecha: datos.date, hora: datos.time });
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
