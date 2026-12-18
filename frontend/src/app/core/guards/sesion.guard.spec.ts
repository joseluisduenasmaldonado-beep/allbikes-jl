import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { sesionGuard } from './sesion.guard';

describe('sesionGuard', () => {
  const ejecutar = (url: string) =>
    TestBed.runInInjectionContext(() => sesionGuard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient()] });
  });

  it('sin sesión redirige a /admin/entrar recordando a dónde iba', () => {
    const resultado = ejecutar('/admin/clientes') as UrlTree;
    expect(resultado.toString()).toBe('/admin/entrar?volver=%2Fadmin%2Fclientes');
  });

  it('con sesión deja pasar', () => {
    sessionStorage.setItem(
      'allbikes.sesion',
      JSON.stringify({ token: 'tk', expira: new Date(Date.now() + 60_000).toISOString(), usuario: { id: 1, nombre: 'A', email: 'a@b.co' } }),
    );
    expect(ejecutar('/admin/clientes')).toBe(true);
  });
});
