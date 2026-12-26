import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Acceso } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { FechaHoraPipe } from '../../../core/pipes/formato.pipes';
import { SesionService } from '../../../core/services/sesion.service';
import { VERSION } from '../../../core/services/version.token';

const MOTIVOS: Record<string, string> = {
  ok: 'Entró',
  clave_incorrecta: 'Contraseña incorrecta',
  usuario_inexistente: 'Correo no registrado',
  usuario_inactivo: 'Usuario desactivado',
};

function coinciden(grupo: AbstractControl): ValidationErrors | null {
  const { nueva, repetir } = grupo.value as { nueva: string; repetir: string };
  return nueva && repetir && nueva !== repetir ? { noCoinciden: true } : null;
}

@Component({
  selector: 'app-cuenta',
  imports: [NgComponentOutlet, ReactiveFormsModule, FechaHoraPipe],
  templateUrl: './cuenta.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CuentaComponent implements OnInit {
  private readonly sesion = inject(SesionService);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly claveVersion = inject(VERSION).piezas.clave ?? null;
  protected readonly usuario = this.sesion.usuario;
  protected readonly accesos = signal<Acceso[]>([]);
  protected readonly errorAccesos = signal<string | null>(null);
  protected readonly guardando = signal(false);
  protected readonly aviso = signal<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  protected readonly form = this.fb.group(
    {
      actual: ['', Validators.required],
      nueva: ['', [Validators.required, Validators.minLength(12)]],
      repetir: ['', Validators.required],
    },
    { validators: coinciden },
  );

  ngOnInit(): void {
    this.cargarAccesos();
  }

  protected motivo(acceso: Acceso): string {
    return MOTIVOS[acceso.motivo] ?? acceso.motivo;
  }

  protected cambiar(): void {
    this.aviso.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      const texto = this.form.hasError('noCoinciden')
        ? 'La contraseña nueva y su repetición no coinciden.'
        : 'Escribe la contraseña actual y una nueva de al menos 12 caracteres.';
      this.aviso.set({ tipo: 'error', texto });
      return;
    }
    const { actual, nueva } = this.form.getRawValue();
    this.guardando.set(true);
    this.sesion.cambiarClave(actual, nueva).subscribe({
      next: () => {
        this.guardando.set(false);
        this.form.reset();
        this.aviso.set({ tipo: 'ok', texto: 'Contraseña cambiada. Las sesiones abiertas en otros equipos se cerraron.' });
      },
      error: (err: unknown) => {
        this.guardando.set(false);
        this.aviso.set({ tipo: 'error', texto: mensajeDeError(err, 'No se pudo cambiar la contraseña.') });
      },
    });
  }

  private cargarAccesos(): void {
    this.sesion.accesos().subscribe({
      next: (lista) => this.accesos.set(lista),
      error: (err: unknown) => this.errorAccesos.set(mensajeDeError(err, 'No se pudieron cargar los accesos.')),
    });
  }
}
