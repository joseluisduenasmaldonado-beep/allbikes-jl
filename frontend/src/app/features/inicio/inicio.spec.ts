import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEGOCIO } from '../../../negocio/ficha';
import { FichaNegocio } from '../../../negocio/negocio.model';
import { FICHA } from '../../core/services/negocio.service';
import { InicioComponent } from './inicio';

function crear(cambios: Partial<FichaNegocio> = {}) {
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
  return fixture;
}

const pintar = (cambios?: Partial<FichaNegocio>): HTMLElement => crear(cambios).nativeElement;

describe('InicioComponent', () => {
  it('no muestra los datos que la ficha deja vacíos', () => {
    const el = pintar({ contacto: {}, horario: '', mapaUrl: '', ubicacionEjemplo: false, logo: '', credito: undefined });
    for (const selector of ['.contacto-directo', '.mapa', 'app-croquis', '.brand img', '.footer__credito']) {
      expect(el.querySelector(selector), selector).toBeNull();
    }
  });

  it('pinta toda la marca a partir de la ficha', () => {
    const el = pintar({
      nombre: 'Moto Ruta',
      eslogan: 'Tu moto al día.',
      ciudad: 'Duitama, Boyacá',
      logo: 'logo.svg',
      portada: { archivo: 'motos.jpg', alt: 'Motos en fila' },
      servicios: [{ nombre: 'Cambio de aceite', descripcion: 'Aceite y filtro.' }],
      contacto: { telefono: '601 555 0100' },
      horario: 'Lunes a sábado, 8 a. m. a 6 p. m.',
      credito: { nombre: 'NEW TECH' },
    });
    const texto = el.textContent ?? '';
    for (const esperado of [
      'Moto Ruta',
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
    expect(el.querySelector('.portada img')?.getAttribute('alt')).toBe('Motos en fila');
    expect(el.querySelector('app-paisaje')).toBeNull();
    // Un servicio sin precio, duración ni pieza se muestra sin huecos.
    expect(el.querySelectorAll('.servicio')).toHaveLength(1);
    expect(el.querySelector('.servicio__precio, app-detalle-pieza')).toBeNull();
    // El formulario de reservas ofrece los mismos servicios.
    expect(el.querySelectorAll('app-reservas input[type="checkbox"]')).toHaveLength(1);
  });

  it('sin foto usa la ilustración y muestra precio, duración y pieza de cada servicio', () => {
    const el = pintar();
    expect(el.querySelector('.portada app-paisaje')).not.toBeNull();
    const [frenos] = el.querySelectorAll('.servicio');
    expect(frenos.textContent).toMatch(/Desde\s*\$\s25\.000\s*45 min/);
    expect(frenos.querySelector('[data-pieza="frenos"]')).not.toBeNull();
  });

  it('muestra el croquis de ejemplo solo mientras no hay un mapa real', () => {
    const el = pintar({ mapaUrl: undefined, ubicacionEjemplo: true });
    expect(el.querySelector('iframe')).toBeNull();
    expect(el.querySelector('app-croquis')?.textContent).toContain('Ubicación de ejemplo');
    TestBed.resetTestingModule();
    const real = pintar({ mapaUrl: 'https://www.google.com/maps/embed?pb=x', ubicacionEjemplo: true });
    expect(real.querySelector('app-croquis')).toBeNull();
    expect(real.querySelector('iframe')).not.toBeNull();
  });

  it('el menú se abre con el botón y se cierra al elegir una sección o con Escape', () => {
    const fixture = crear();
    const el: HTMLElement = fixture.nativeElement;
    const boton = el.querySelector<HTMLButtonElement>('.menu-boton')!;
    const abierto = () => {
      fixture.detectChanges();
      return boton.getAttribute('aria-expanded') === 'true' && !!el.querySelector('.menu--abierto');
    };
    expect(abierto()).toBe(false);
    boton.click();
    expect(abierto()).toBe(true);
    boton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(abierto()).toBe(false);
    boton.click();
    el.querySelector<HTMLElement>('.menu a[href="#contacto"]')!.click();
    expect(abierto()).toBe(false);
  });
});
