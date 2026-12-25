import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DatosBicicleta, Bicicleta, Mensaje } from '../models/admin.model';
import { CreadoResponse } from '../models/api.model';

@Injectable({ providedIn: 'root' })
export class BicicletasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/bicicletas`;

  listar(): Observable<Bicicleta[]> {
    return this.http.get<Bicicleta[]>(this.url);
  }

  crear(datos: DatosBicicleta): Observable<CreadoResponse> {
    return this.http.post<CreadoResponse>(this.url, datos);
  }

  actualizar(id: number, datos: DatosBicicleta): Observable<Mensaje> {
    return this.http.put<Mensaje>(`${this.url}/${id}`, datos);
  }

  eliminar(id: number): Observable<Mensaje> {
    return this.http.delete<Mensaje>(`${this.url}/${id}`);
  }
}
