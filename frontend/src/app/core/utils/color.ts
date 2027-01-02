import { ColoresNegocio } from '../../../negocio/negocio.model';

/** El fondo más oscuro sobre el que hay texto de la marca: --niebla en styles.css. */
const FONDO = '#dfe8e2';
const NEGRO = '#0b0b0d';
const BLANCO = '#ffffff';
/** Contraste mínimo de WCAG AA para texto normal. */
const CONTRASTE_MINIMO = 4.5;

/** Colores listos para usar: siempre legibles, aunque el de la marca sea muy oscuro o muy claro. */
export interface Tema {
  principal: string;
  claro: string;
  /** Texto encima de un botón con el color de la marca. */
  sobrePrincipal: string;
  /** Variantes para texto y bordes sobre el fondo claro de la página. */
  textoPrincipal: string;
  textoClaro: string;
}

export function temaDesdeColor({ principal, claro }: ColoresNegocio): Tema {
  const base = principal.toLowerCase();
  const sobrePrincipal = contraste(NEGRO, base) >= contraste(BLANCO, base) ? NEGRO : BLANCO;
  // El tono claro se acerca al blanco solo mientras el texto del botón se siga leyendo sobre él.
  const tonoClaro =
    claro?.toLowerCase() ??
    mezclarMientras(base, BLANCO, 0.2, (c) => contraste(sobrePrincipal, c) >= CONTRASTE_MINIMO);
  return {
    principal: base,
    claro: tonoClaro,
    sobrePrincipal,
    textoPrincipal: oscurecerHastaLeerse(base),
    textoClaro: oscurecerHastaLeerse(tonoClaro),
  };
}

/** Relación de contraste de WCAG entre dos colores #rrggbb: de 1 (iguales) a 21. */
export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

function oscurecerHastaLeerse(color: string): string {
  let resultado = color;
  for (let paso = 1; contraste(resultado, FONDO) < CONTRASTE_MINIMO && paso <= 20; paso++) {
    resultado = mezclar(color, NEGRO, paso / 20);
  }
  return resultado;
}

function mezclarMientras(
  color: string,
  otro: string,
  maximo: number,
  sirve: (c: string) => boolean,
): string {
  for (let cantidad = maximo; cantidad > 0; cantidad -= 0.02) {
    const mezcla = mezclar(color, otro, cantidad);
    if (sirve(mezcla)) return mezcla;
  }
  return color;
}

function mezclar(color: string, otro: string, cantidad: number): string {
  const [a, b] = [canales(color), canales(otro)];
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * cantidad)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}

function luminancia(color: string): number {
  const [r, g, b] = canales(color).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function canales(color: string): number[] {
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
}
