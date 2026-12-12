import { Injectable, signal } from '@angular/core';

/**
 * Clave de administración que exigen las rutas de gestión del backend.
 * Vive solo en memoria: al recargar o cerrar la pestaña se olvida, para que
 * no quede guardada en el navegador de un equipo compartido.
 */
@Injectable({ providedIn: 'root' })
export class ClaveAdminService {
  private readonly valor = signal<string | null>(null);
  readonly clave = this.valor.asReadonly();

  guardar(clave: string): void {
    this.valor.set(clave.trim() || null);
  }

  olvidar(): void {
    this.valor.set(null);
  }
}
