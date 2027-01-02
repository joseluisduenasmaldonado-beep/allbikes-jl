import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { environment } from '../../../../environments/environment';
import { fechaIso } from '../../../core/utils/fecha';
import { ResumenComponent } from './resumen';

function iniciar() {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
  });
  const fixture = TestBed.createComponent(ResumenComponent);
  fixture.detectChanges();
  const http = TestBed.inject(HttpTestingController);
  return {
    el: fixture.nativeElement as HTMLElement,
    pintar: () => fixture.detectChanges(),
    reservas: http.expectOne(`${environment.apiUrl}/reservas`),
    ordenes: http.expectOne(`${environment.apiUrl}/ordenes`),
  };
}

describe('ResumenComponent', () => {
  it('muestra las citas de hoy y enlaza a los listados filtrados', () => {
    const { el, pintar, reservas, ordenes } = iniciar();
    reservas.flush([
      {
        id: 1,
        name: 'Ana',
        phone: '300',
        date: fechaIso(),
        time: '09:30:00',
        estado: 'pendiente',
        services: ['Frenos'],
      },
    ]);
    ordenes.flush([
      {
        id: 1,
        marca: 'GW',
        modelo: 'Zebra',
        cliente: 'Luis',
        descripcion: 'Parche',
        estado: 'lista',
      },
    ]);
    pintar();

    expect(el.querySelector('.agenda')?.textContent).toMatch(/09:30\s*Ana\s*Frenos\s*Pendiente/);
    expect(el.textContent).toContain('GW Zebra de Luis');
    expect(el.textContent).toContain('Nada en proceso.');
    expect([...el.querySelectorAll('a')].map((a) => a.getAttribute('href'))).toEqual([
      'tel:300',
      '/admin/reservas?estado=pendiente',
      '/admin/ordenes?estado=lista',
    ]);
  });

  it('explica el error y permite reintentar', () => {
    const { el, pintar, reservas, ordenes } = iniciar();
    ordenes.flush([]);
    reservas.flush({ error: 'No hay conexión con la base.' }, { status: 503, statusText: 'x' });
    pintar();
    expect(el.querySelector('[role="alert"]')?.textContent).toContain('No hay conexión');
    expect(el.querySelector<HTMLButtonElement>('button')?.disabled).toBe(false);
  });
});
