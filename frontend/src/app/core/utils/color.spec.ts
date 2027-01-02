import { contraste, temaDesdeColor } from './color';

const FONDO = '#d0ddd5';

describe('temaDesdeColor', () => {
  it('calcula el contraste según WCAG', () => {
    expect(contraste('#ffffff', '#000000')).toBeCloseTo(21, 1);
    expect(contraste('#777777', '#777777')).toBeCloseTo(1, 5);
  });

  it('conserva los colores de la ficha en botones y dibujos', () => {
    expect(temaDesdeColor({ principal: '#ff7a18', claro: '#ff9a3c' })).toEqual({
      principal: '#ff7a18',
      claro: '#ff9a3c',
      sobrePrincipal: '#0b0b0d',
      textoPrincipal: expect.stringMatching(/^#[0-9a-f]{6}$/),
      textoClaro: expect.stringMatching(/^#[0-9a-f]{6}$/),
    });
  });

  it.each(['#000000', '#0a1a4f', '#7a0010', '#1d4ed8', '#0f766e', '#808080', '#ffee00', '#ffffff'])(
    'con %s el texto se lee sobre el fondo y sobre los botones',
    (principal) => {
      const tema = temaDesdeColor({ principal });
      expect(contraste(tema.textoPrincipal, FONDO)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(tema.textoClaro, FONDO)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(tema.sobrePrincipal, tema.principal)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(tema.sobrePrincipal, tema.claro)).toBeGreaterThanOrEqual(4.5);
    },
  );
});
