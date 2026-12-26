import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppComponent } from '../app/app';
import { routes } from '../app/app.routes';
import { sesionInterceptor } from '../app/core/interceptors/sesion.interceptor';
import { VERSION } from '../app/core/services/version.token';
import { VERSION_ACTUAL as INSTALADA } from '../app/version';
import { RECARGAR } from './acceso-demo';
import { VERSION_ACTUAL as DEMO } from './version';

describe('Recorrido de la demostración', () => {
  const recargar = vi.fn();
  let harness: RouterTestingHarness;

  async function abrir(ruta: string, version = DEMO): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([sesionInterceptor, ...version.interceptores])),
        { provide: VERSION, useValue: version },
        { provide: RECARGAR, useValue: recargar },
      ],
    });
    harness = await RouterTestingHarness.create(ruta);
    return pagina();
  }

  const pagina = (): HTMLElement => harness.fixture.nativeElement;

  function boton(texto: string, dentro: HTMLElement = pagina()): HTMLElement {
    const encontrado = [...dentro.querySelectorAll<HTMLElement>('button, a')].find((b) =>
      b.textContent?.includes(texto),
    );
    if (!encontrado) throw new Error(`No está el botón "${texto}"`);
    return encontrado;
  }

  async function pulsar(texto: string, dentro?: HTMLElement): Promise<void> {
    boton(texto, dentro).click();
    await harness.fixture.whenStable();
    harness.detectChanges();
  }

  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    recargar.mockClear();
  });
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('un enlace directo al panel pide entrar sin contraseña y lleva a esa sección', async () => {
    await abrir('/admin/ordenes');
    expect(pagina().querySelector('input')).toBeNull();
    await pulsar('Entrar al panel de prueba');
    expect(pagina().querySelector('h1')?.textContent).toContain('Órdenes de trabajo');
    expect(pagina().textContent).toContain('Mariana Quintero');
  });

  it('una reserva hecha en la página aparece en el panel', async () => {
    await abrir('/');
    expect(pagina().textContent).toContain('usa datos inventados');
    const formulario = pagina().querySelector<HTMLElement>('app-reservas')!;
    formulario.querySelector<HTMLInputElement>('input[type="checkbox"]')!.click();
    for (const [campo, valor] of Object.entries({
      date: '2027-01-15',
      name: 'Visitante X',
      phone: '555 010 0199',
      email: 'x@example.com',
    })) {
      const input = formulario.querySelector<HTMLInputElement>(`[formControlName="${campo}"]`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    formulario.querySelector('form')!.dispatchEvent(new Event('submit'));
    harness.detectChanges();
    expect(formulario.textContent).toContain('ningún negocio recibió tus datos');
    await pulsar('Verlo en el panel', formulario);
    expect(pagina().querySelector('.admin-item__nombre')?.textContent).toBe('Visitante X');
  });

  it('Mi cuenta explica por qué no hay contraseña', async () => {
    await abrir('/admin/cuenta');
    await pulsar('Entrar al panel de prueba');
    expect(pagina().textContent).toContain('En la demostración no hay contraseñas');
    expect(pagina().querySelector('input[type="password"]')).toBeNull();
  });

  it('el pie enlaza al WhatsApp de quien lo desarrolla', async () => {
    await abrir('/');
    expect(boton('Quiero uno para mi negocio').getAttribute('href')).toMatch(
      /^https:\/\/wa\.me\/57\d{10}\?text=Hola/,
    );
  });

  it('la barra entra al panel y reinicia los datos', async () => {
    await abrir('/');
    const app = TestBed.createComponent(AppComponent);
    app.detectChanges();
    boton('Reiniciar datos', app.nativeElement).click();
    expect(recargar).toHaveBeenCalledOnce();
    boton('Probar el panel', app.nativeElement).click();
    await vi.waitFor(() => {
      app.detectChanges();
      expect(app.nativeElement.textContent).toContain('Ver la página');
    });
  });

  it('la versión instalada no muestra nada de la demo y pide contraseña', async () => {
    await abrir('/admin/entrar', INSTALADA);
    expect(pagina().querySelector('input[type="password"]')).not.toBeNull();
    const app = TestBed.createComponent(AppComponent);
    app.detectChanges();
    expect(app.nativeElement.textContent).not.toContain('Demostración');
  });
});
