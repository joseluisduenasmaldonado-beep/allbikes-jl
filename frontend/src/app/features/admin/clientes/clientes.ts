import { ChangeDetectionStrategy, Component, ElementRef, Injector, OnInit, afterNextRender, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Cliente } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { LlamarPipe } from '../../../core/pipes/formato.pipes';
import { ClientesService } from '../../../core/services/clientes.service';
import { enfocarPrimerError } from '../../../core/utils/formulario';
import { BotonEliminarComponent } from '../../../shared/boton-eliminar';

@Component({
  selector: 'app-clientes',
  imports: [LlamarPipe, ReactiveFormsModule, BotonEliminarComponent],
  templateUrl: './clientes.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientesComponent implements OnInit {
  private readonly api = inject(ClientesService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly cargando = signal(true);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  /** Cliente que se está editando (null = el formulario crea uno nuevo). */
  protected readonly editando = signal<Cliente | null>(null);
  protected readonly busqueda = signal('');
  protected readonly visibles = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    if (!texto) return this.clientes();
    return this.clientes().filter((c) =>
      [c.nombre, c.telefono, c.email ?? ''].some((campo) => campo.toLowerCase().includes(texto)),
    );
  });

  protected readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    telefono: ['', [Validators.required, Validators.maxLength(20)]],
    email: ['', [Validators.email, Validators.maxLength(100)]],
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.api.listar().subscribe({
      next: (lista) => {
        this.clientes.set(lista);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar los clientes.'));
      },
    });
  }

  protected abrir(): void {
    this.formAbierto.set(true);
    this.enfocar('#cliente-nombre');
  }

  /** Espera a que la pantalla cambie: el elemento puede no existir todavía. */
  private enfocar(selector: string): void {
    afterNextRender(() => this.elemento.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected editar(cliente: Cliente): void {
    this.editando.set(cliente);
    this.aviso.set(null);
    this.form.setValue({ nombre: cliente.nombre, telefono: cliente.telefono, email: cliente.email ?? '' });
    this.abrir();
  }

  protected cancelar(): void {
    this.editando.set(null);
    this.form.reset();
    this.formAbierto.set(false);
    this.enfocar('#boton-nuevo');
  }

  protected guardar(): void {
    this.error.set(null);
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados.');
      enfocarPrimerError(this.form, this.elemento);
      return;
    }
    const datos = this.form.getRawValue();
    const editando = this.editando();
    const peticion = editando ? this.api.actualizar(editando.id, datos) : this.api.crear(datos);
    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.aviso.set(editando ? 'Cliente actualizado.' : 'Cliente creado.');
        this.cancelar();
        this.cargar();
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo guardar el cliente.'));
      },
    });
  }

  protected eliminar(cliente: Cliente): void {
    this.error.set(null);
    this.aviso.set(null);
    this.api.eliminar(cliente.id).subscribe({
      next: () => {
        this.clientes.update((lista) => lista.filter((c) => c.id !== cliente.id));
        this.aviso.set('Cliente eliminado.');
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err, 'No se pudo eliminar el cliente.')),
    });
  }
}
