import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NEGOCIO } from '../../../negocio/ficha';
import { Acceso, Sesion } from '../models/admin.model';

const CLAVE_ALMACEN = `${NEGOCIO.id}.sesion`;

/**
 * Sesión del panel de administración.
 * Se guarda en sessionStorage: sobrevive a recargar la página, pero se borra al cerrar la
 * pestaña, para que no quede abierta en un equipo compartido. El token caduca en el
 * servidor (8 h por defecto) y aquí se descarta en cuanto vence.
 */
@Injectable({ providedIn: 'root' })
export class SesionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/auth`;
  private readonly actual = signal<Sesion | null>(leerGuardada());

  readonly usuario = computed(() => this.actual()?.usuario ?? null);

  /** Token vigente o null si no hay sesión o ya caducó. */
  token(): string | null {
    const sesion = this.actual();
    if (!sesion) return null;
    if (Date.parse(sesion.expira) <= Date.now()) {
      this.cerrar();
      return null;
    }
    return sesion.token;
  }

  activa(): boolean {
    return this.token() !== null;
  }

  entrar(email: string, password: string): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.url}/login`, { email, password }).pipe(tap((s) => this.guardar(s)));
  }

  cambiarClave(actual: string, nueva: string): Observable<Sesion> {
    return this.http.post<Sesion>(`${this.url}/cambiar-clave`, { actual, nueva }).pipe(tap((s) => this.guardar(s)));
  }

  /** Últimos intentos de inicio de sesión (correctos y fallidos). */
  accesos(): Observable<Acceso[]> {
    return this.http.get<Acceso[]>(`${this.url}/accesos`);
  }

  cerrar(): void {
    this.actual.set(null);
    sessionStorage.removeItem(CLAVE_ALMACEN);
  }

  private guardar(sesion: Sesion): void {
    this.actual.set(sesion);
    sessionStorage.setItem(CLAVE_ALMACEN, JSON.stringify(sesion));
  }
}

function leerGuardada(): Sesion | null {
  try {
    const sesion = JSON.parse(sessionStorage.getItem(CLAVE_ALMACEN) ?? 'null') as Sesion | null;
    if (sesion && typeof sesion.token === 'string' && Date.parse(sesion.expira) > Date.now()) return sesion;
  } catch {
    // Dato corrupto: se descarta.
  }
  sessionStorage.removeItem(CLAVE_ALMACEN);
  return null;
}
