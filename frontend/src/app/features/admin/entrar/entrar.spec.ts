import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { sesionInterceptor } from '../../../core/interceptors/sesion.interceptor';
import { EntrarComponent } from './entrar';

describe('EntrarComponent', () => {
  let fixture: ComponentFixture<EntrarComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;
  let navegar: ReturnType<typeof vi.spyOn>;

  function escribir(nombre: string, valor: string): void {
    const input = el.querySelector<HTMLInputElement>(`[formControlName="${nombre}"]`)!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  function entrar(volver?: string): void {
    if (volver !== undefined) fixture.componentRef.setInput('volver', volver);
    escribir('email', 'admin@taller.co');
    escribir('password', 'clave larga de prueba');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  const respuesta = () => ({
    token: 'tk',
    expira: new Date(Date.now() + 3600_000).toISOString(),
    usuario: { id: 1, nombre: 'Admin', email: 'admin@taller.co' },
  });

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [EntrarComponent],
      providers: [provideRouter([]), provideHttpClient(withInterceptors([sesionInterceptor])), provideHttpClientTesting()],
    });
    navegar = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(EntrarComponent);
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('sin datos no llama a la API y avisa', () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    http.expectNone(`${environment.apiUrl}/auth/login`);
    expect(el.querySelector('[role="alert"]')!.textContent).toContain('Escribe tu correo');
  });

  it('al entrar vuelve a la sección que pedía', () => {
    entrar('/admin/clientes');
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(respuesta());
    expect(navegar).toHaveBeenCalledWith('/admin/clientes');
  });

  it('no redirige fuera del panel aunque lo pida la URL', () => {
    entrar('https://sitio-falso.com');
    http.expectOne(`${environment.apiUrl}/auth/login`).flush(respuesta());
    expect(navegar).toHaveBeenCalledWith('/admin');
  });

  it('con credenciales malas muestra el mensaje del servidor y borra la contraseña', () => {
    entrar();
    http
      .expectOne(`${environment.apiUrl}/auth/login`)
      .flush({ error: 'Correo o contraseña incorrectos.' }, { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')!.textContent).toContain('Correo o contraseña incorrectos.');
    expect(el.querySelector<HTMLInputElement>('[formControlName="password"]')!.value).toBe('');
    expect(navegar).not.toHaveBeenCalled();
  });
});
