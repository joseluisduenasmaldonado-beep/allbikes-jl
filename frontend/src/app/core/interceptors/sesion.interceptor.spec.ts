import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { SesionService } from '../services/sesion.service';
import { sesionInterceptor } from './sesion.interceptor';

describe('sesionInterceptor', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  let sesion: SesionService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.setItem(
      'allbikes.sesion',
      JSON.stringify({ token: 'tk', expira: new Date(Date.now() + 3600_000).toISOString(), usuario: { id: 1, nombre: 'A', email: 'a@b.co' } }),
    );
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(withInterceptors([sesionInterceptor])), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
    sesion = TestBed.inject(SesionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    backend.verify();
    sessionStorage.clear();
  });

  it('añade el token solo a nuestra API, nunca a otros dominios ni al login', () => {
    http.get(`${environment.apiUrl}/clientes`).subscribe();
    http.get('https://otro-sitio.com/api/x').subscribe();
    http.post(`${environment.apiUrl}/auth/login`, {}).subscribe();
    expect(backend.expectOne(`${environment.apiUrl}/clientes`).request.headers.get('Authorization')).toBe('Bearer tk');
    expect(backend.expectOne('https://otro-sitio.com/api/x').request.headers.has('Authorization')).toBe(false);
    expect(backend.expectOne(`${environment.apiUrl}/auth/login`).request.headers.has('Authorization')).toBe(false);
  });

  it('ante un 401 cierra la sesión y lleva a la pantalla de entrada', () => {
    const navegar = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    http.get(`${environment.apiUrl}/clientes`).subscribe({ error: () => undefined });
    backend.expectOne(`${environment.apiUrl}/clientes`).flush({ error: 'x' }, { status: 401, statusText: 'Unauthorized' });
    expect(sesion.activa()).toBe(false);
    expect(navegar).toHaveBeenCalledWith(['/admin/entrar'], expect.objectContaining({ queryParams: expect.objectContaining({ motivo: 'caducada' }) }));
  });

  it('un error distinto de 401 no cierra la sesión', () => {
    http.get(`${environment.apiUrl}/clientes`).subscribe({ error: () => undefined });
    backend.expectOne(`${environment.apiUrl}/clientes`).flush({ error: 'x' }, { status: 500, statusText: 'Error' });
    expect(sesion.activa()).toBe(true);
  });
});
