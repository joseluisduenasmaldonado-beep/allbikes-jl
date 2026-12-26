import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEGOCIO } from '../../../negocio/ficha';
import { FichaNegocio } from '../../../negocio/negocio.model';
import { FICHA } from '../../core/services/negocio.service';
import { InicioComponent } from './inicio';

function pintar(cambios: Partial<FichaNegocio> = {}): HTMLElement {
  TestBed.configureTestingModule({
    providers: [
      { provide: FICHA, useValue: { ...NEGOCIO, ...cambios } },
      provideRouter([]),
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });
  const fixture = TestBed.createComponent(InicioComponent);
  fixture.detectChanges();
  return fixture.nativeElement;
}

describe('InicioComponent', () => {
  it('no muestra los datos que la ficha deja vacíos', () => {
    const el = pintar({ contacto: {}, horario: '', mapaUrl: '', logo: '', credito: undefined });
    for (const selector of ['.contacto-directo', '.map-frame', '.brand img', '.footer__credito']) {
      expect(el.querySelector(selector), selector).toBeNull();
    }
  });

  it('pinta toda la marca a partir de la ficha', () => {
    const el = pintar({
      nombre: 'Moto Ruta',
      eslogan: 'Tu moto al día.',
      ciudad: 'Duitama, Boyacá',
      logo: 'logo.svg',
      imagenes: { portada: { archivo: 'motos.jpg', alt: 'Motos en fila' } },
      servicios: [{ nombre: 'Cambio de aceite', descripcion: 'Aceite y filtro.' }],
      contacto: { telefono: '601 555 0100' },
      horario: 'Lunes a sábado, 8 a. m. a 6 p. m.',
      credito: { nombre: 'NEW TECH' },
    });
    const texto = el.textContent ?? '';
    for (const esperado of [
      'Bienvenido a Moto Ruta',
      'Tu moto al día.',
      'Duitama, Boyacá',
      'Aceite y filtro.',
      '601 555 0100',
      'Lunes a sábado',
      'NEW TECH',
    ]) {
      expect(texto).toContain(esperado);
    }
    expect(texto).not.toContain(NEGOCIO.nombre);
    expect(el.querySelector('.brand img')?.getAttribute('src')).toBe('assets/logo.svg');
    expect(el.querySelector('.brand img')?.getAttribute('alt')).toBe('Moto Ruta');
    expect(el.querySelectorAll('.hero-image-block img')).toHaveLength(1);
    expect(el.querySelectorAll('.card--clickable')).toHaveLength(1);
    // El formulario de reservas ofrece los mismos servicios.
    expect(el.querySelectorAll('app-reservas input[type="checkbox"]')).toHaveLength(1);
  });
});
