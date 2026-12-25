import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosOrden, EstadoOrden, Mensaje, Orden } from '../models/admin.model';
import { CreadoResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class OrdenesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ordenes`;

  listar(): Observable<Orden[]> {
    return this.http.get<Orden[]>(this.url);
  }

  crear(datos: DatosOrden): Observable<CreadoResponse> {
    return this.http.post<CreadoResponse>(this.url, datos);
  }

  cambiarEstado(id: number, estado: EstadoOrden): Observable<Mensaje> {
    return this.http.patch<Mensaje>(`${this.url}/${id}/estado`, { estado });
  }

  eliminar(id: number): Observable<Mensaje> {
    return this.http.delete<Mensaje>(`${this.url}/${id}`);
  }
}
