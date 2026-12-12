import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ClaveAdminService } from '../services/clave-admin.service';
import { claveAdminInterceptor } from './clave-admin.interceptor';

describe('claveAdminInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let claves: ClaveAdminService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([claveAdminInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    claves = TestBed.inject(ClaveAdminService);
  });

  afterEach(() => backend.verify());

  it('no añade cabecera si no hay clave', () => {
    http.get(`${environment.apiUrl}/reservas`).subscribe();
    const req = backend.expectOne(`${environment.apiUrl}/reservas`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('envía la clave solo a nuestra API', () => {
    claves.guardar('clave-secreta');
    http.get(`${environment.apiUrl}/reservas`).subscribe();
    http.get('https://otro-sitio.example/api/reservas').subscribe();

    const propia = backend.expectOne(`${environment.apiUrl}/reservas`);
    expect(propia.request.headers.get('Authorization')).toBe('Bearer clave-secreta');
    const ajena = backend.expectOne('https://otro-sitio.example/api/reservas');
    expect(ajena.request.headers.has('Authorization')).toBe(false);
    propia.flush([]);
    ajena.flush([]);
  });

  it('olvida la clave si el backend responde 401', () => {
    claves.guardar('clave-vieja');
    http.get(`${environment.apiUrl}/reservas`).subscribe({ error: () => undefined });
    backend
      .expectOne(`${environment.apiUrl}/reservas`)
      .flush({ error: 'Clave de administración incorrecta o ausente.' }, { status: 401, statusText: 'Unauthorized' });
    expect(claves.clave()).toBeNull();
  });
});
