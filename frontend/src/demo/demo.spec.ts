import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { AppComponent } from '../app/app';
import { routes } from '../app/app.routes';
import { fechaIso } from '../app/core/utils/fecha';
import { sesionInterceptor } from '../app/core/interceptors/sesion.interceptor';
import { TituloStrategy } from '../app/core/services/titulo.strategy';
import { VERSION } from '../app/core/services/version.token';
import { VERSION_ACTUAL as INSTALADA } from '../app/version';
import { RECARGAR } from './acceso-demo';
import { CLAVE_MARCA } from './marca-demo';
import { VERSION_ACTUAL as DEMO } from './version';

describe('Recorrido de la demostración', () => {
  const recargar = vi.fn();
  let harness: RouterTestingHarness;

  async function abrir(ruta: string, version = DEMO): Promise<HTMLElement> {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes, withComponentInputBinding()),
        provideHttpClient(withInterceptors([sesionInterceptor, ...version.interceptores])),
        { provide: TitleStrategy, useExisting: TituloStrategy },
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
    vi.restoreAllMocks();
    document.documentElement.removeAttribute('style');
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
      date: fechaIso(new Date(Date.now() + 86_400_000)),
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
    const nombres = [...pagina().querySelectorAll('.admin-item__nombre')].map((n) => n.textContent);
    expect(nombres).toContain('Visitante X');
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

  it('el visitante ve la página, el panel y el WhatsApp con su negocio, y puede volver', async () => {
    HTMLDialogElement.prototype.showModal ??= () => {};
    HTMLDialogElement.prototype.close ??= () => {};
    vi.spyOn(HTMLDialogElement.prototype, 'showModal').mockImplementation(() => {});
    const cerrar = vi.spyOn(HTMLDialogElement.prototype, 'close').mockImplementation(() => {});
    await abrir('/');
    const app = TestBed.createComponent(AppComponent);
    app.detectChanges();
    const barra: HTMLElement = app.nativeElement.querySelector('app-barra-demo');
    const escribir = (campo: string, valor: string) => {
      const input = barra.querySelector<HTMLInputElement>(`[formControlName="${campo}"]`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    };
    const pintar = () => {
      app.detectChanges();
      harness.detectChanges();
    };

    boton('Pruébalo con tu negocio', barra).click();
    escribir('nombre', '   ');
    escribir('ciudad', 'Duitama');
    barra.querySelector('form')!.dispatchEvent(new Event('submit'));
    pintar();
    expect(barra.textContent).toContain('Escribe el nombre del negocio.');
    expect(cerrar).not.toHaveBeenCalled();

    escribir('nombre', ' Ciclo $& <b>Ruta</b> ');
    [...barra.querySelectorAll('label')].find((l) => l.textContent?.includes('Azul'))!.click();
    barra.querySelector('form')!.dispatchEvent(new Event('submit'));
    pintar();
    expect(cerrar).toHaveBeenCalledOnce();
    expect(pagina().querySelector('.brand')?.textContent?.trim()).toBe('Ciclo $& <b>Ruta</b>');
    expect(pagina().textContent).toContain('Taller de bicicletas en Duitama.');
    expect(pagina().textContent).not.toContain('All Bikes');
    expect(pagina().querySelector('iframe')).toBeNull();
    expect(document.title).toContain('Demostración · Ciclo $&');
    expect(document.documentElement.style.getPropertyValue('--primary')).toBe('#2b7fff');
    const whatsapp = () => decodeURIComponent(boton('Quiero uno').getAttribute('href')!);
    expect(whatsapp()).toContain('Ciclo $& <b>Ruta</b> (Duitama)');

    boton('Volver a All Bikes JL', barra).click();
    pintar();
    expect(pagina().querySelector('.brand')?.textContent?.trim()).toBe('All Bikes JL');
    expect(localStorage.getItem(CLAVE_MARCA)).toBeNull();
  });

  it('recuerda el negocio al volver y descarta uno dañado', async () => {
    localStorage.setItem(
      CLAVE_MARCA,
      JSON.stringify({ nombre: 'Ciclo Ruta', ciudad: 'Duitama', color: '#2B7FFF' }),
    );
    await abrir('/');
    expect(pagina().querySelector('.brand')?.textContent?.trim()).toBe('Ciclo Ruta');
    for (const dañada of ['{', '[]', '{"nombre":"X","ciudad":"Y","color":"red;x"}']) {
      TestBed.resetTestingModule();
      localStorage.setItem(CLAVE_MARCA, dañada);
      await abrir('/');
      expect(pagina().querySelector('.brand')?.textContent?.trim(), dañada).toBe('All Bikes JL');
    }
  });

  it('la barra entra al panel y reinicia los datos', async () => {
    await abrir('/');
    const app = TestBed.createComponent(AppComponent);
    app.detectChanges();
    boton('Reiniciar', app.nativeElement).click();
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
