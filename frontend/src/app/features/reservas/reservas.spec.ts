import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { claveAdminInterceptor } from '../../core/interceptors/clave-admin.interceptor';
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
      providers: [provideHttpClient(withInterceptors([claveAdminInterceptor])), provideHttpClientTesting()],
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
      .map((c) => c.parentElement?.textContent?.trim());
    expect(marcados).toEqual(['Ajuste de cambios']);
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

  describe('lista de reservas (gestión)', () => {
    function verReservas(): void {
      Array.from(el.querySelectorAll<HTMLButtonElement>('button'))
        .find((b) => b.textContent?.includes('Ver reservas'))!
        .click();
      fixture.detectChanges();
    }

    function escribirClave(clave: string): void {
      const input = el.querySelector<HTMLInputElement>('.clave-admin input[type="password"]')!;
      input.value = clave;
      input.dispatchEvent(new Event('input'));
      el.querySelector('.clave-admin')!.dispatchEvent(new Event('submit'));
      fixture.detectChanges();
    }

    it('pide la clave antes de consultar las reservas', () => {
      verReservas();
      http.expectNone(`${environment.apiUrl}/reservas`);
      expect(el.querySelector('.clave-admin')).not.toBeNull();
      expect(el.textContent).not.toContain('No hay reservas registradas');
    });

    it('con la clave carga la lista enviando la cabecera de autorización', () => {
      verReservas();
      escribirClave('mi-clave-larga');

      const req = http.expectOne(`${environment.apiUrl}/reservas`);
      expect(req.request.method).toBe('GET');
      expect(req.request.headers.get('Authorization')).toBe('Bearer mi-clave-larga');
      req.flush([{ id: 1, name: 'Ana', phone: '300', email: 'ana@correo.com', services: [], date: '2099-01-15', time: null, notes: null, estado: 'pendiente', created_at: '2099-01-01T00:00:00Z' }]);
      fixture.detectChanges();

      expect(el.querySelector('.reserva__nombre')?.textContent).toContain('Ana');
      expect(el.querySelector('.clave-admin')).toBeNull();
    });

    it('si la clave es incorrecta muestra el error y la vuelve a pedir', () => {
      verReservas();
      escribirClave('equivocada');
      http
        .expectOne(`${environment.apiUrl}/reservas`)
        .flush({ error: 'Clave de administración incorrecta o ausente.' }, { status: 401, statusText: 'Unauthorized' });
      fixture.detectChanges();

      expect(el.querySelector('[role="alert"]')?.textContent).toContain('Clave de administración incorrecta');
      expect(el.querySelector('.clave-admin')).not.toBeNull();
      expect(el.querySelector('.reserva')).toBeNull();
    });
  });
});
