import type { FichaNegocio } from './negocio.model';

const COLOR = /^#[0-9a-f]{6}$/i;
const MAPA_GOOGLE = 'https://www.google.com/maps/embed?';

export function esMapaDeGoogle(url: string | undefined): url is string {
  return !!url && url.startsWith(MAPA_GOOGLE);
}

export function soloDigitos(telefono: string): string {
  return telefono.replace(/\D/g, '');
}

/** Devuelve los problemas de la ficha; vacío si está bien. Se ejecuta antes de compilar. */
export function validarFicha(ficha: FichaNegocio): string[] {
  const errores: string[] = [];

  if (!/^[a-z0-9-]+$/.test(ficha.id)) errores.push('id: usa solo minúsculas, números y guiones.');
  for (const campo of ['nombre', 'actividad', 'eslogan', 'descripcion', 'ciudad'] as const) {
    if (!ficha[campo].trim()) errores.push(`${campo}: es obligatorio.`);
  }

  const { principal, claro } = ficha.colores;
  if (!COLOR.test(principal)) errores.push('colores.principal: usa el formato #rrggbb.');
  if (claro && !COLOR.test(claro)) errores.push('colores.claro: usa el formato #rrggbb.');

  const nombres = ficha.servicios.map((s) => s.nombre.trim().toLowerCase());
  if (nombres.length === 0) errores.push('servicios: agrega al menos uno.');
  if (nombres.some((n) => n.length === 0 || n.length > 100)) {
    errores.push('servicios: cada nombre debe tener entre 1 y 100 caracteres.');
  }
  for (const repetido of new Set(nombres.filter((n, i) => nombres.indexOf(n) !== i))) {
    errores.push(`servicios: "${repetido}" está repetido.`);
  }

  for (const { nombre, desde, minutos } of ficha.servicios) {
    if ([desde, minutos].some((n) => n !== undefined && !(Number.isInteger(n) && n > 0))) {
      errores.push(`servicios: "${nombre}" necesita precio y minutos enteros, mayores que cero.`);
    }
  }

  if (ficha.mapaUrl && !esMapaDeGoogle(ficha.mapaUrl)) {
    errores.push('mapaUrl: usa el enlace de "Insertar un mapa" de Google Maps.');
  }

  const { whatsapp } = ficha.contacto;
  if (whatsapp) {
    const digitos = soloDigitos(whatsapp).length;
    if (digitos < 11 || digitos > 15) {
      errores.push('contacto.whatsapp: incluye el indicativo del país (11 a 15 dígitos).');
    }
  }
  return errores;
}
