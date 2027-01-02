import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { Cliente } from '../../../core/models/admin.model';
import { ClientesComponent } from './clientes';

const URL = `${environment.apiUrl}/clientes`;
const CLIENTES: Cliente[] = [
  { id: 1, nombre: 'Ana Pérez', telefono: '3001112233', email: 'ana@correo.co', created_at: '' },
  { id: 2, nombre: 'Luis Gómez', telefono: '3014445566', email: null, created_at: '' },
];

describe('ClientesComponent', () => {
  let fixture: ComponentFixture<ClientesComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;

  function escribir(nombre: string, valor: string): void {
    const input = el.querySelector<HTMLInputElement>(`[formControlName="${nombre}"]`)!;
    input.value = valor;
    input.dispatchEvent(new Event('input'));
  }

  const enviar = () => {
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [ClientesComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ClientesComponent);
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(URL).flush(CLIENTES);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('crea un cliente y recarga la lista', () => {
    expect(el.querySelector('form')).toBeNull();
    el.querySelector<HTMLButtonElement>('#boton-nuevo')!.click();
    fixture.detectChanges();
    escribir('nombre', 'Marta Ruiz');
    escribir('telefono', '3027778899');
    enviar();
    const req = http.expectOne({ method: 'POST', url: URL });
    expect(req.request.body).toEqual({ nombre: 'Marta Ruiz', telefono: '3027778899', email: '' });
    req.flush({ id: 3, message: 'Cliente creado.' });
    http.expectOne({ method: 'GET', url: URL }).flush([...CLIENTES]);
    fixture.detectChanges();
    expect(el.textContent).toContain('Cliente creado.');
    expect(el.querySelector('form')).toBeNull();
  });

  it('edita con PUT usando los datos cargados en el formulario', () => {
    el.querySelector<HTMLButtonElement>('[aria-label="Editar a Ana Pérez"]')!.click();
    fixture.detectChanges();
    escribir('telefono', '3009998877');
    enviar();
    const req = http.expectOne({ method: 'PUT', url: `${URL}/1` });
    expect(req.request.body).toEqual({ nombre: 'Ana Pérez', telefono: '3009998877', email: 'ana@correo.co' });
    req.flush({ message: 'ok' });
    http.expectOne({ method: 'GET', url: URL }).flush(CLIENTES);
  });

  it('muestra el 409 del servidor al eliminar un cliente con bicicletas', () => {
    el.querySelector<HTMLButtonElement>('app-boton-eliminar button')!.click();
    fixture.detectChanges();
    el.querySelector<HTMLButtonElement>('app-boton-eliminar button')!.click();
    http
      .expectOne({ method: 'DELETE', url: `${URL}/1` })
      .flush({ error: 'No se puede eliminar porque tiene registros asociados.' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(el.querySelector('[role="alert"]')!.textContent).toContain('tiene registros asociados');
  });

  it('busca por nombre, teléfono o correo', () => {
    const buscar = el.querySelector<HTMLInputElement>('input[type="search"]')!;
    buscar.value = '301';
    buscar.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect([...el.querySelectorAll('.admin-item__nombre')].map((n) => n.textContent)).toEqual(['Luis Gómez']);
  });
});
