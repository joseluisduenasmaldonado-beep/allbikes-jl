import { Injectable, Signal, computed, inject, signal } from '@angular/core';
import { FICHA } from '../app/core/services/negocio.service';
import { NEGOCIO } from '../negocio/ficha';
import { FichaNegocio } from '../negocio/negocio.model';

export const CLAVE_MARCA = `${NEGOCIO.id}.demo-marca`;
export const LARGO_NOMBRE = 40;
export const LARGO_CIUDAD = 60;

/** Lo que escribe el visitante para ver la demo con su negocio. */
export interface Marca {
  nombre: string;
  ciudad: string;
  color: string;
}

/** Pone el negocio del visitante en lugar del de ejemplo. Solo se guarda en su navegador. */
@Injectable({ providedIn: 'root' })
export class MarcaDemo {
  private readonly base = inject(FICHA);
  private readonly actual = signal(leerGuardada());

  /** null: se muestra el negocio de ejemplo. */
  readonly marca = this.actual.asReadonly();
  readonly ficha: Signal<FichaNegocio> = computed(() => {
    const marca = this.actual();
    return marca ? fichaConMarca(this.base, marca) : this.base;
  });

  /** Devuelve false si faltan datos o el color no es válido. */
  usar(datos: Marca): boolean {
    const marca = limpiar(datos);
    if (!marca) return false;
    this.actual.set(marca);
    try {
      localStorage.setItem(CLAVE_MARCA, JSON.stringify(marca));
    } catch {
      // Almacenamiento bloqueado: la marca dura hasta que se recargue la página.
    }
    return true;
  }

  quitar(): void {
    this.actual.set(null);
    try {
      localStorage.removeItem(CLAVE_MARCA);
    } catch {
      // Sin almacenamiento no hay nada que borrar.
    }
  }
}

/** Se quitan los datos que serían del negocio de ejemplo: logo, foto, contacto, horario y mapa. */
function fichaConMarca(base: FichaNegocio, { nombre, ciudad, color }: Marca): FichaNegocio {
  return {
    ...base,
    nombre,
    ciudad,
    descripcion: base.descripcion.replace(base.ciudad, () => ciudad),
    colores: { principal: color },
    logo: undefined,
    portada: undefined,
    contacto: {},
    horario: undefined,
    mapaUrl: undefined,
  };
}

function limpiar(datos: Partial<Record<keyof Marca, unknown>> | null): Marca | null {
  const texto = (valor: unknown, largo: number) =>
    typeof valor === 'string' ? valor.trim().slice(0, largo).trim() : '';
  const marca = {
    nombre: texto(datos?.nombre, LARGO_NOMBRE),
    ciudad: texto(datos?.ciudad, LARGO_CIUDAD),
    color: texto(datos?.color, 7).toLowerCase(),
  };
  return marca.nombre && marca.ciudad && /^#[0-9a-f]{6}$/.test(marca.color) ? marca : null;
}

function leerGuardada(): Marca | null {
  try {
    return limpiar(JSON.parse(localStorage.getItem(CLAVE_MARCA) ?? 'null'));
  } catch {
    return null;
  }
}
