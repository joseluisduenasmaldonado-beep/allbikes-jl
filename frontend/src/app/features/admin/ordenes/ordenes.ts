import { ChangeDetectionStrategy, Component, ElementRef, Injector, OnInit, afterNextRender, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Bicicleta, ESTADOS_ORDEN, EstadoOrden, Orden } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { FechaHoraPipe, PesosPipe } from '../../../core/pipes/formato.pipes';
import { BicicletasService } from '../../../core/services/bicicletas.service';
import { OrdenesService } from '../../../core/services/ordenes.service';
import { enfocarPrimerError } from '../../../core/utils/formulario';
import { BotonEliminarComponent } from '../../../shared/boton-eliminar';

@Component({
  selector: 'app-ordenes',
  imports: [ReactiveFormsModule, BotonEliminarComponent, FechaHoraPipe, PesosPipe],
  templateUrl: './ordenes.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class OrdenesComponent implements OnInit {
  private readonly api = inject(OrdenesService);
  private readonly bicicletasApi = inject(BicicletasService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly estados = ESTADOS_ORDEN;
  protected readonly ordenes = signal<Orden[]>([]);
  protected readonly bicicletas = signal<Bicicleta[]>([]);
  protected readonly cargando = signal(true);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  /** Filtro inicial: llega en la dirección, por ejemplo ?estado=lista. */
  readonly estado = input<string>();
  protected readonly filtro = linkedSignal<EstadoOrden | ''>(
    () => this.estados.find((e) => e.valor === this.estado())?.valor ?? '',
  );
  protected readonly visibles = computed(() => {
    const filtro = this.filtro();
    return filtro ? this.ordenes().filter((o) => o.estado === filtro) : this.ordenes();
  });

  protected readonly form = this.fb.group({
    bicicleta_id: ['', Validators.required],
    descripcion: ['', [Validators.required, Validators.maxLength(1000)]],
    total: ['0', [Validators.required, Validators.pattern(/^\d+(\.\d{1,2})?$/)]],
    estado: this.fb.control<EstadoOrden>('recibida'),
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    forkJoin({ ordenes: this.api.listar(), bicicletas: this.bicicletasApi.listar() }).subscribe({
      next: ({ ordenes, bicicletas }) => {
        this.ordenes.set(ordenes);
        this.bicicletas.set(bicicletas);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar las órdenes.'));
      },
    });
  }

  protected filtrar(valor: string): void {
    this.filtro.set(valor as EstadoOrden | '');
  }

  protected abrir(): void {
    this.formAbierto.set(true);
    this.enfocar('#orden-bici');
  }

  /** Espera a que la pantalla cambie: el elemento puede no existir todavía. */
  private enfocar(selector: string): void {
    afterNextRender(() => this.elemento.querySelector<HTMLElement>(selector)?.focus(), {
      injector: this.injector,
    });
  }

  protected cancelar(): void {
    this.form.reset();
    this.error.set(null);
    this.formAbierto.set(false);
    this.enfocar('#boton-nuevo');
  }

  protected invalido(campo: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected crear(): void {
    this.error.set(null);
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Revisa los campos marcados.');
      enfocarPrimerError(this.form, this.elemento);
      return;
    }
    const valores = this.form.getRawValue();
    this.guardando.set(true);
    this.api
      .crear({
        bicicleta_id: Number(valores.bicicleta_id),
        descripcion: valores.descripcion,
        estado: valores.estado,
        total: Number(valores.total),
      })
      .subscribe({
        next: () => {
          this.guardando.set(false);
          this.aviso.set('Orden de trabajo creada.');
          this.cancelar();
          this.cargar();
        },
        error: (err: unknown) => {
          this.guardando.set(false);
          this.error.set(mensajeDeError(err, 'No se pudo crear la orden.'));
        },
      });
  }

  protected cambiarEstado(orden: Orden, estado: string): void {
    const nuevo = estado as EstadoOrden;
    this.error.set(null);
    this.aviso.set(null);
    this.api.cambiarEstado(orden.id, nuevo).subscribe({
      // Recarga para traer la fecha de entrega que pone el servidor al marcarla "entregada".
      next: () => this.cargar(),
      error: (err: unknown) => {
        this.cargar();
        this.error.set(mensajeDeError(err, 'No se pudo cambiar el estado.'));
      },
    });
  }

  protected eliminar(orden: Orden): void {
    this.error.set(null);
    this.aviso.set(null);
    this.api.eliminar(orden.id).subscribe({
      next: () => {
        this.ordenes.update((lista) => lista.filter((o) => o.id !== orden.id));
        this.aviso.set('Orden eliminada.');
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err, 'No se pudo eliminar la orden.')),
    });
  }
}
