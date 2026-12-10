import { TestBed, ComponentFixture } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../environments/environment';
import { ContactoComponent } from './contacto';

describe('ContactoComponent', () => {
  let fixture: ComponentFixture<ContactoComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ContactoComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ContactoComponent);
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('envía el mensaje y limpia el formulario', () => {
    const campos: Record<string, string> = { name: 'Ana', email: 'ana@correo.com', message: 'Hola' };
    for (const [nombre, valor] of Object.entries(campos)) {
      const input = el.querySelector<HTMLInputElement>(`[formControlName="${nombre}"]`)!;
      input.value = valor;
      input.dispatchEvent(new Event('input'));
    }
    el.querySelector('form')!.dispatchEvent(new Event('submit'));

    const req = http.expectOne(`${environment.apiUrl}/contacto`);
    expect(req.request.body).toEqual(campos);
    req.flush({ id: 1, message: 'Mensaje recibido.' });
    fixture.detectChanges();

    expect(el.querySelector('.form-msg')?.textContent).toContain('Mensaje enviado');
    expect(el.querySelector<HTMLInputElement>('[formControlName="name"]')!.value).toBe('');
  });
});
