import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreadoResponse } from '../models/api.model';
import { EstadoReserva, NuevaReserva, Reserva } from '../models/reserva.model';

@Injectable({ providedIn: 'root' })
export class ReservasService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/reservas`;

  listar(): Observable<Reserva[]> {
    return this.http.get<Reserva[]>(this.url);
  }

  crear(reserva: NuevaReserva): Observable<CreadoResponse> {
    return this.http.post<CreadoResponse>(this.url, reserva);
  }

  cambiarEstado(id: number, estado: EstadoReserva): Observable<{ message: string }> {
    return this.http.patch<{ message: string }>(`${this.url}/${id}/estado`, { estado });
  }

  eliminar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.url}/${id}`);
  }
}
