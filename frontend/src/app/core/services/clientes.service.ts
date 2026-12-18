import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosCliente, Cliente, Mensaje } from '../models/admin.model';
import { CreadoResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class ClientesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/clientes`;

  listar(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.url);
  }

  crear(datos: DatosCliente): Observable<CreadoResponse> {
    return this.http.post<CreadoResponse>(this.url, datos);
  }

  actualizar(id: number, datos: DatosCliente): Observable<Mensaje> {
    return this.http.put<Mensaje>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<Mensaje> {
    return this.http.delete<Mensaje>(`${this.url}/${id}`);
  }
}
