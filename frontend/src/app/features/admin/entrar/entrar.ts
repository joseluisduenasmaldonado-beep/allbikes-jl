import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { mensajeDeError } from '../../../core/models/api.model';
import { NegocioService } from '../../../core/services/negocio.service';
import { SesionService } from '../../../core/services/sesion.service';
import { VERSION } from '../../../core/services/version.token';
import { destinoSeguro } from '../../../core/utils/rutas';

@Component({
  selector: 'app-entrar',
  imports: [NgComponentOutlet, ReactiveFormsModule, RouterLink],
  templateUrl: './entrar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntrarComponent implements OnInit {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  /** Parámetros de la URL (?volver=/admin/clientes&motivo=caducada). */
  readonly volver = input<string>();
  readonly motivo = input<string>();

  protected readonly ficha = inject(NegocioService).ficha;
  protected readonly destino = computed(() => destinoSeguro(this.volver()));
  protected readonly entradaVersion = inject(VERSION).piezas.entrada ?? null;
  protected readonly enviando = signal(false);
  protected readonly error = signal<string | null>(null);
  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  ngOnInit(): void {
    if (this.sesion.activa()) void this.router.navigateByUrl(this.destino());
  }

  protected entrar(): void {
    this.error.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Escribe tu correo y tu contraseña.');
      return;
    }
    const { email, password } = this.form.getRawValue();
    this.enviando.set(true);
    this.sesion.entrar(email, password).subscribe({
      next: () => {
        this.enviando.set(false);
        void this.router.navigateByUrl(this.destino());
      },
      error: (err: unknown) => {
        this.enviando.set(false);
        this.form.controls.password.reset();
        this.error.set(mensajeDeError(err, 'No se pudo iniciar sesión. Intenta de nuevo.'));
      },
    });
  }
}
