import { NEGOCIO } from './ficha';
import { FichaNegocio } from './negocio.model';
import { validarFicha } from './validar-ficha';

const con = (cambios: Partial<FichaNegocio>): string[] => validarFicha({ ...NEGOCIO, ...cambios });

describe('validarFicha', () => {
  it('acepta la ficha del proyecto', () => {
    expect(validarFicha(NEGOCIO)).toEqual([]);
  });

  it('exige los textos principales y un identificador simple', () => {
    expect(con({ nombre: '  ' })).toEqual(['nombre: es obligatorio.']);
    expect(con({ id: 'Mi Taller' })).toEqual(['id: usa solo minúsculas, números y guiones.']);
  });

  it('exige colores #rrggbb', () => {
    expect(con({ colores: { principal: 'naranja' } })).toEqual([
      'colores.principal: usa el formato #rrggbb.',
    ]);
    expect(con({ colores: { principal: '#112233', claro: '#fff' } })).toEqual([
      'colores.claro: usa el formato #rrggbb.',
    ]);
  });

  it('rechaza servicios repetidos, vacíos o más largos que la columna de la base', () => {
    const servicio = { nombre: 'Frenos', descripcion: 'Ajuste.' };
    expect(con({ servicios: [] })).toEqual(['servicios: agrega al menos uno.']);
    expect(con({ servicios: [servicio, { ...servicio, nombre: ' frenos ' }] })).toEqual([
      'servicios: "frenos" está repetido.',
    ]);
    expect(con({ servicios: [{ ...servicio, nombre: 'x'.repeat(101) }] })).toEqual([
      'servicios: cada nombre debe tener entre 1 y 100 caracteres.',
    ]);
  });

  it('rechaza precios y duraciones que no son enteros positivos', () => {
    const servicio = { nombre: 'Frenos', descripcion: 'Ajuste.' };
    const error = 'servicios: "Frenos" necesita precio y minutos enteros, mayores que cero.';
    expect(con({ servicios: [{ ...servicio, desde: 25000, minutos: 45 }] })).toEqual([]);
    expect(con({ servicios: [{ ...servicio, desde: 0 }] })).toEqual([error]);
    expect(con({ servicios: [{ ...servicio, minutos: 7.5 }] })).toEqual([error]);
  });

  it('solo admite mapas para insertar de Google Maps', () => {
    expect(con({ mapaUrl: '' })).toEqual([]);
    for (const mapaUrl of [
      'https://ejemplo.com/mapa',
      'https://www.google.com.ejemplo.com/maps/embed?pb=1',
      'javascript:alert(1)',
    ]) {
      expect(con({ mapaUrl })).toEqual([
        'mapaUrl: usa el enlace de "Insertar un mapa" de Google Maps.',
      ]);
    }
  });

  it('exige el WhatsApp con indicativo de país', () => {
    expect(con({ contacto: { whatsapp: '+57 300-123-4567' } })).toEqual([]);
    expect(con({ contacto: { whatsapp: '300123' } })).toEqual([
      'contacto.whatsapp: incluye el indicativo del país (11 a 15 dígitos).',
    ]);
  });
});
