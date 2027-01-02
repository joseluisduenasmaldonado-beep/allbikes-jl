import { ChangeDetectionStrategy, Component, ElementRef, Injector, OnInit, afterNextRender, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Bicicleta, Cliente, DatosBicicleta } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { BicicletasService } from '../../../core/services/bicicletas.service';
import { ClientesService } from '../../../core/services/clientes.service';
import { enfocarPrimerError } from '../../../core/utils/formulario';
import { BotonEliminarComponent } from '../../../shared/boton-eliminar';

const ANIO_MAX = new Date().getFullYear() + 1;

@Component({
  selector: 'app-bicicletas',
  imports: [ReactiveFormsModule, BotonEliminarComponent],
  templateUrl: './bicicletas.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BicicletasComponent implements OnInit {
  private readonly api = inject(BicicletasService);
  private readonly clientesApi = inject(ClientesService);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly injector = inject(Injector);
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  protected readonly anioMax = ANIO_MAX;
  protected readonly bicicletas = signal<Bicicleta[]>([]);
  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly cargando = signal(true);
  protected readonly formAbierto = signal(false);
  protected readonly guardando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly editando = signal<Bicicleta | null>(null);

  protected readonly form = this.fb.group({
    cliente_id: ['', Validators.required],
    marca: ['', [Validators.required, Validators.maxLength(50)]],
    modelo: ['', Validators.maxLength(50)],
    color: ['', Validators.maxLength(30)],
    anio: ['', [Validators.min(1950), Validators.max(ANIO_MAX), Validators.pattern(/^\d{4}$/)]],
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    forkJoin({ bicicletas: this.api.listar(), clientes: this.clientesApi.listar() }).subscribe({
      next: ({ bicicletas, clientes }) => {
        this.bicicletas.set(bicicletas);
        this.clientes.set(clientes);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar las bicicletas.'));
      },
    });
  }

  protected abrir(): void {
    this.formAbierto.set(true);
    this.enfocar('#bici-cliente');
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

  protected editar(bici: Bicicleta): void {
    this.editando.set(bici);
    this.aviso.set(null);
    this.form.setValue({
      cliente_id: String(bici.cliente_id),
      marca: bici.marca,
      modelo: bici.modelo ?? '',
      color: bici.color ?? '',
      anio: bici.anio ? String(bici.anio) : '',
    });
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
    const valores = this.form.getRawValue();
    const datos: DatosBicicleta = {
      cliente_id: Number(valores.cliente_id),
      marca: valores.marca,
      modelo: valores.modelo,
      color: valores.color,
      anio: valores.anio ? Number(valores.anio) : null,
    };
    const editando = this.editando();
    const peticion = editando ? this.api.actualizar(editando.id, datos) : this.api.crear(datos);
    this.guardando.set(true);
    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.aviso.set(editando ? 'Bicicleta actualizada.' : 'Bicicleta registrada.');
        this.cancelar();
        this.cargar();
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo guardar la bicicleta.'));
      },
    });
  }

  protected eliminar(bici: Bicicleta): void {
    this.error.set(null);
    this.aviso.set(null);
    this.api.eliminar(bici.id).subscribe({
      next: () => {
        this.bicicletas.update((lista) => lista.filter((b) => b.id !== bici.id));
        this.aviso.set('Bicicleta eliminada.');
      },
      error: (err: unknown) => this.error.set(mensajeDeError(err, 'No se pudo eliminar la bicicleta.')),
    });
  }
}
