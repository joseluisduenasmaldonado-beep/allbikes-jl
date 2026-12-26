import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../environments/environment';
import { sesionInterceptor } from '../../core/interceptors/sesion.interceptor';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { ReservasComponent } from './reservas';

describe('ReservasComponent', () => {
  let fixture: ComponentFixture<ReservasComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;

  function escribir(nombre: string, valor: string): void {
    const input = el.querySelector<HTMLInputElement>(`[formControlName="${nombre}"]`)!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  function enviar(): void {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ReservasComponent],
      providers: [provideRouter([]), provideHttpClient(withInterceptors([sesionInterceptor])), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ReservasComponent);
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('no envía si el formulario está incompleto y muestra los errores', () => {
    enviar();
    http.expectNone(`${environment.apiUrl}/reservas`);
    expect(el.querySelector('.form-msg')?.textContent).toContain('Revisa los campos');
    expect(el.textContent).toContain('Selecciona al menos un servicio.');
  });

  it('marca el servicio elegido desde una tarjeta', async () => {
    TestBed.inject(ServicioSeleccionadoService).seleccionar('Ajuste de cambios');
    fixture.detectChanges();
    await fixture.whenStable();
    const marcados = Array.from(el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]'))
      .filter((c) => c.checked)
      .map((c) => c.parentElement?.querySelector('.check__nombre')?.textContent);
    expect(marcados).toEqual(['Ajuste de cambios']);
  });

  it('suma el precio y la duración de los servicios elegidos', () => {
    const [frenos, , , limpieza] = el.querySelectorAll<HTMLInputElement>('input[type="checkbox"]');
    frenos.click();
    limpieza.click();
    fixture.detectChanges();
    const estimado = () => el.querySelector('.estimado')?.textContent?.trim();
    expect(estimado()).toMatch(/desde\s*\$\s70\.000\s*2 h 15 min/);
    frenos.click();
    limpieza.click();
    fixture.detectChanges();
    expect(estimado()).toBe('');
  });

  it('envía la reserva válida y muestra la confirmación', () => {
    el.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    escribir('date', '2099-01-15');
    escribir('name', 'Ana');
    escribir('phone', '3001234567');
    escribir('email', 'ana@correo.com');
    enviar();

    const req = http.expectOne(`${environment.apiUrl}/reservas`);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toMatchObject({
      name: 'Ana',
      services: ['Ajuste de frenos'],
      date: '2099-01-15',
    });
    req.flush({ id: 1, message: 'Reserva creada.' });
    fixture.detectChanges();

    expect(el.querySelector('.form-msg')?.textContent).toContain('Reserva registrada');
  });

  it('muestra el mensaje de error que devuelve el backend', () => {
    el.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    escribir('date', '2099-01-15');
    escribir('name', 'Ana');
    escribir('phone', '3001234567');
    escribir('email', 'ana@correo.com');
    enviar();

    http
      .expectOne(`${environment.apiUrl}/reservas`)
      .flush({ error: 'La fecha no es válida (formato AAAA-MM-DD).' }, { status: 400, statusText: 'Bad Request' });
    fixture.detectChanges();

    expect(el.querySelector('.form-msg')?.textContent).toContain('La fecha no es válida');
  });
});
