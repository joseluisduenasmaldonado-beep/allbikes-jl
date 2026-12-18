import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CreadoResponse } from '../models/api.model';
import { MensajeRecibido } from '../models/admin.model';
import { MensajeContacto } from '../models/contacto.model';

@Injectable({ providedIn: 'root' })
export class ContactoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/contacto`;

  enviar(mensaje: MensajeContacto): Observable<CreadoResponse> {
    return this.http.post<CreadoResponse>(this.url, mensaje);
  }

  /** Mensajes recibidos (exige sesión en el panel). */
  listar(): Observable<MensajeRecibido[]> {
    return this.http.get<MensajeRecibido[]>(this.url);
  }
}
