import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NEGOCIO } from '../../negocio/ficha';
import { LARGO_CIUDAD, LARGO_NOMBRE, MarcaDemo } from '../marca-demo';

const COLORES = [
  { valor: '#ff7a18', nombre: 'Naranja' },
  { valor: '#e5383b', nombre: 'Rojo' },
  { valor: '#f2c230', nombre: 'Amarillo' },
  { valor: '#2fa36b', nombre: 'Verde' },
  { valor: '#2b7fff', nombre: 'Azul' },
  { valor: '#9b5de5', nombre: 'Morado' },
];

/** Ventana donde el visitante escribe su negocio y ve la demo con su nombre y su color. */
@Component({
  selector: 'app-tu-negocio-demo',
  imports: [ReactiveFormsModule],
  templateUrl: './tu-negocio.html',
  styleUrl: './tu-negocio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TuNegocioDemoComponent {
  private readonly demo = inject(MarcaDemo);
  private readonly ventana = viewChild.required<ElementRef<HTMLDialogElement>>('ventana');

  protected readonly ejemplo = NEGOCIO.nombre;
  protected readonly colores = COLORES;
  protected readonly largoNombre = LARGO_NOMBRE;
  protected readonly largoCiudad = LARGO_CIUDAD;
  protected readonly marca = this.demo.marca;
  protected readonly aviso = signal('');
  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, Validators.pattern(/\S/)]],
    ciudad: ['', [Validators.required, Validators.pattern(/\S/)]],
    color: [COLORES[0].valor],
  });

  protected abrir(): void {
    this.form.reset(this.marca() ?? undefined);
    this.aviso.set('');
    this.ventana().nativeElement.showModal();
  }

  protected invalido(campo: 'nombre' | 'ciudad'): boolean {
    const control = this.form.controls[campo];
    return control.invalid && control.touched;
  }

  protected usar(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || !this.demo.usar(this.form.getRawValue())) return;
    this.cerrar(`Ahora ves la demostración como ${this.marca()?.nombre}.`);
  }

  protected volverAlEjemplo(): void {
    this.demo.quitar();
    this.cerrar(`Volviste a ${this.ejemplo}.`);
  }

  protected cerrar(aviso = ''): void {
    this.ventana().nativeElement.close();
    this.aviso.set(aviso);
  }
}
