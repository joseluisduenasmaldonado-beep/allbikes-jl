import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ReservasService } from './reservas.service';

describe('ReservasService', () => {
  let service: ReservasService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ReservasService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lista las reservas con GET /reservas', () => {
    service.listar().subscribe((lista) => expect(lista).toEqual([]));
    const req = http.expectOne(`${environment.apiUrl}/reservas`);
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('elimina con DELETE /reservas/:id', () => {
    service.eliminar(5).subscribe();
    const req = http.expectOne(`${environment.apiUrl}/reservas/5`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'ok' });
  });
});
