import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { Sesion } from '../models/admin.model';
import { SesionService } from './sesion.service';

const SESION: Sesion = {
  token: 'token-de-prueba',
  expira: new Date(Date.now() + 3600_000).toISOString(),
  usuario: { id: 1, nombre: 'Admin', email: 'admin@taller.co' },
};

describe('SesionService', () => {
  function crear(): { sesion: SesionService; http: HttpTestingController } {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    return { sesion: TestBed.inject(SesionService), http: TestBed.inject(HttpTestingController) };
  }

  beforeEach(() => sessionStorage.clear());

  it('al entrar guarda la sesión en sessionStorage (no en localStorage)', () => {
    const { sesion, http } = crear();
    sesion.entrar('admin@taller.co', 'clave larga de prueba').subscribe();
    const req = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.body).toEqual({ email: 'admin@taller.co', password: 'clave larga de prueba' });
    req.flush(SESION);
    expect(sesion.token()).toBe('token-de-prueba');
    expect(sesion.usuario()?.nombre).toBe('Admin');
    expect(JSON.parse(sessionStorage.getItem('allbikes.sesion')!).token).toBe('token-de-prueba');
    expect(localStorage.getItem('allbikes.sesion')).toBeNull();
  });

  it('recupera la sesión guardada al recargar y descarta la caducada', () => {
    sessionStorage.setItem('allbikes.sesion', JSON.stringify(SESION));
    expect(crear().sesion.activa()).toBe(true);

    TestBed.resetTestingModule();
    sessionStorage.setItem('allbikes.sesion', JSON.stringify({ ...SESION, expira: new Date(Date.now() - 1000).toISOString() }));
    expect(crear().sesion.activa()).toBe(false);
    expect(sessionStorage.getItem('allbikes.sesion')).toBeNull();
  });

  it('cerrar borra la sesión', () => {
    sessionStorage.setItem('allbikes.sesion', JSON.stringify(SESION));
    const { sesion } = crear();
    sesion.cerrar();
    expect(sesion.token()).toBeNull();
    expect(sessionStorage.getItem('allbikes.sesion')).toBeNull();
  });
});
