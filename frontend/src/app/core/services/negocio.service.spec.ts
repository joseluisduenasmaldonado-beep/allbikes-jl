import { TestBed } from '@angular/core/testing';
import { NEGOCIO } from '../../../negocio/ficha';
import { FichaNegocio } from '../../../negocio/negocio.model';
import { FICHA, NegocioService } from './negocio.service';

function crear(cambios: Partial<FichaNegocio> = {}): NegocioService {
  TestBed.configureTestingModule({
    providers: [{ provide: FICHA, useValue: { ...NEGOCIO, ...cambios } }],
  });
  return TestBed.inject(NegocioService);
}

describe('NegocioService', () => {
  const variable = (nombre: string) => document.documentElement.style.getPropertyValue(nombre);

  afterEach(() => document.documentElement.removeAttribute('style'));

  it('pasa los colores de la ficha a las variables de estilo', () => {
    crear({ colores: { principal: '#0a1a4f' } });
    TestBed.tick();
    expect(variable('--primary')).toBe('#0a1a4f');
    expect(variable('--on-primary')).toBe('#ffffff');
    expect(variable('--primary-text')).not.toBe('#0a1a4f');
  });

  it('arma los enlaces de contacto y omite los datos vacíos', () => {
    const negocio = crear({
      contacto: { telefono: '', whatsapp: '+57 300-123-4567', correo: 'hola@example.com' },
    });
    expect(negocio.contacto()).toEqual([
      { etiqueta: 'WhatsApp', texto: '+57 300-123-4567', url: 'https://wa.me/573001234567' },
      { etiqueta: 'Correo', texto: 'hola@example.com', url: 'mailto:hola@example.com' },
    ]);
  });

  it('no entrega un mapa que no sea de Google', () => {
    expect(crear({ mapaUrl: 'https://ejemplo.com/mapa' }).mapa()).toBeNull();
  });
});
