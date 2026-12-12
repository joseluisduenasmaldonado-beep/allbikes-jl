import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { SERVICIOS } from '../../core/data/servicios';
import { mensajeDeError } from '../../core/models/api.model';
import { Reserva } from '../../core/models/reserva.model';
import { ClaveAdminService } from '../../core/services/clave-admin.service';
import { ReservasService } from '../../core/services/reservas.service';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';

interface Aviso {
  tipo: 'ok' | 'error';
  texto: string;
}

function alMenosUno(control: AbstractControl<string[]>): ValidationErrors | null {
  return control.value.length > 0 ? null : { required: true };
}

/** Fecha local de hoy en formato AAAA-MM-DD, para el mínimo del selector de fecha. */
function hoyIso(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

@Component({
  selector: 'app-reservas',
  imports: [ReactiveFormsModule],
  templateUrl: './reservas.html',
  styleUrl: './reservas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReservasComponent {
  private readonly api = inject(ReservasService);
  private readonly seleccionado = inject(ServicioSeleccionadoService);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly claveAdmin = inject(ClaveAdminService);

  protected readonly servicios = SERVICIOS;
  protected readonly fechaMinima = hoyIso();
  protected readonly enviando = signal(false);
  protected readonly aviso = signal<Aviso | null>(null);
  protected readonly mostrarLista = signal(false);
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly errorLista = signal<string | null>(null);
  /** Campo para escribir la clave de administración antes de ver las reservas. */
  protected readonly claveCtrl = this.fb.control('', Validators.required);

  protected readonly form = this.fb.group({
    services: this.fb.control<string[]>([], alMenosUno),
    date: ['', Validators.required],
    time: [''],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    phone: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(100)]],
    notes: ['', Validators.maxLength(1000)],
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
        if (this.mostrarLista() && this.claveAdmin.clave()) this.cargarReservas();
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

  protected alternarLista(): void {
    const mostrar = !this.mostrarLista();
    this.mostrarLista.set(mostrar);
    // Sin clave todavía se muestra el campo para escribirla; con clave se carga la lista.
    if (mostrar && this.claveAdmin.clave()) this.cargarReservas();
  }

  protected entrar(evento: Event): void {
    evento.preventDefault();
    if (this.claveCtrl.invalid) {
      this.errorLista.set('Escribe la clave de administración.');
      return;
    }
    this.claveAdmin.guardar(this.claveCtrl.value);
    this.claveCtrl.reset();
    this.cargarReservas();
  }

  protected salir(): void {
    this.claveAdmin.olvidar();
    this.reservas.set([]);
    this.errorLista.set(null);
  }

  protected eliminar(reserva: Reserva): void {
    this.api.eliminar(reserva.id).subscribe({
      next: () => this.reservas.update((lista) => lista.filter((r) => r.id !== reserva.id)),
      error: (err: unknown) => this.errorLista.set(mensajeDeError(err, 'No se pudo eliminar la reserva.')),
    });
  }

  private cargarReservas(): void {
    this.errorLista.set(null);
    this.api.listar().subscribe({
      next: (lista) => this.reservas.set(lista),
      error: (err: unknown) => {
        this.reservas.set([]);
        this.errorLista.set(mensajeDeError(err, 'No se pudieron cargar las reservas.'));
      },
    });
  }
}
