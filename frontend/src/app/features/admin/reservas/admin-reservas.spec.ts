import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '../../../../environments/environment';
import { Reserva } from '../../../core/models/reserva.model';
import { AdminReservasComponent } from './admin-reservas';

const URL = `${environment.apiUrl}/reservas`;
const RESERVAS: Reserva[] = [
  { id: 1, name: 'Ana', phone: '300', email: 'ana@correo.co', date: '2099-12-20', time: '09:30:00', notes: null, estado: 'pendiente', services: ['Frenos'], created_at: '2026-12-17T10:00:00.000Z' },
  { id: 2, name: 'Luis', phone: '301', email: 'luis@correo.co', date: '2099-12-21', time: null, notes: 'Llega tarde', estado: 'confirmada', services: ['Cambios'], created_at: '2026-12-17T11:00:00.000Z' },
];

describe('AdminReservasComponent', () => {
  let fixture: ComponentFixture<AdminReservasComponent>;
  let el: HTMLElement;
  let http: HttpTestingController;

  const nombres = () => [...el.querySelectorAll('.admin-item__nombre')].map((n) => n.textContent?.trim());

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AdminReservasComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(AdminReservasComponent);
    el = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne(URL).flush(RESERVAS);
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('lista las reservas y filtra por estado', () => {
    expect(nombres()).toEqual(['Ana', 'Luis']);
    const filtro = el.querySelector<HTMLSelectElement>('.admin-filtros select')!;
    filtro.value = 'confirmada';
    filtro.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(nombres()).toEqual(['Luis']);
  });

  it('empieza filtrada con el estado de la dirección e ignora uno que no existe', () => {
    fixture.componentRef.setInput('estado', 'pendiente');
    fixture.detectChanges();
    expect(nombres()).toEqual(['Ana']);
    expect(el.querySelector<HTMLSelectElement>('.admin-filtros select')!.value).toBe('pendiente');
    fixture.componentRef.setInput('estado', 'otro');
    fixture.detectChanges();
    expect(nombres()).toEqual(['Ana', 'Luis']);
  });

  it('pone primero las próximas y separa las anteriores', () => {
    const otra = (id: number, name: string, date: string): Reserva => ({ ...RESERVAS[0], id, name, date });
    [...el.querySelectorAll('button')].find((b) => b.textContent === 'Actualizar')!.click();
    http.expectOne(URL).flush([otra(3, 'Ayer', '2026-01-02'), otra(4, 'Antier', '2026-01-01'), RESERVAS[1], RESERVAS[0]]);
    fixture.detectChanges();
    expect(nombres()).toEqual(['Ana', 'Luis', 'Ayer', 'Antier']);
    expect([...el.querySelectorAll('.admin-grupo')].map((g) => g.textContent)).toEqual(['Próximas', 'Anteriores']);
    expect(el.querySelector('.admin-item__contacto a')?.getAttribute('href')).toBe('tel:300');
  });

  it('cambia el estado con PATCH', () => {
    const selector = el.querySelector<HTMLSelectElement>('.admin-item__acciones select')!;
    selector.value = 'confirmada';
    selector.dispatchEvent(new Event('change'));
    const req = http.expectOne(`${URL}/1/estado`);
    expect(req.request.method).toBe('PATCH');
    expect(req.request.body).toEqual({ estado: 'confirmada' });
    req.flush({ message: 'ok' });
  });

  it('eliminar pide confirmación antes de borrar', () => {
    const primerBoton = () => el.querySelector<HTMLButtonElement>('app-boton-eliminar button')!;
    primerBoton().click();
    fixture.detectChanges();
    http.expectNone(`${URL}/1`);
    expect(primerBoton().textContent).toContain('Sí, eliminar');
    primerBoton().click();
    http.expectOne({ method: 'DELETE', url: `${URL}/1` }).flush({ message: 'ok' });
    fixture.detectChanges();
    expect(nombres()).toEqual(['Luis']);
  });
});
