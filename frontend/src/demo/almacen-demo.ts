import { Injectable, inject } from '@angular/core';
import { FICHA } from '../app/core/services/negocio.service';
import { NEGOCIO } from '../negocio/ficha';
import { DatosDemo, datosIniciales } from './datos-iniciales';

/** `scripts/demo.mjs` busca este texto para confirmar que la demo no quedó en la versión instalada. */
export const CLAVE_DATOS = `${NEGOCIO.id}.demo-navegador`;

/** Pasados estos días los datos se generan otra vez, para que las fechas sigan siendo cercanas. */
const DIAS_VIGENTES = 7;

/** Datos de la demo: viven en el navegador del visitante, o en memoria si no se puede guardar. */
@Injectable({ providedIn: 'root' })
export class AlmacenDemo {
  private readonly ficha = inject(FICHA);
  private memoria: string | null = null;

  leer(): DatosDemo {
    return interpretar(this.textoGuardado()) ?? this.reiniciar();
  }

  /** Aplica el cambio, lo guarda y devuelve lo que responda la función. */
  cambiar<T>(cambio: (datos: DatosDemo) => T): T {
    const datos = this.leer();
    const resultado = cambio(datos);
    this.guardar(datos);
    return resultado;
  }

  reiniciar(): DatosDemo {
    const datos = datosIniciales(new Date(), this.ficha.servicios);
    this.guardar(datos);
    return datos;
  }

  private textoGuardado(): string | null {
    if (this.memoria !== null) return this.memoria;
    try {
      return localStorage.getItem(CLAVE_DATOS);
    } catch {
      return null;
    }
  }

  private guardar(datos: DatosDemo): void {
    const texto = JSON.stringify(datos);
    try {
      localStorage.setItem(CLAVE_DATOS, texto);
      this.memoria = null;
    } catch {
      // Almacenamiento bloqueado o lleno: la demo sigue hasta que se recargue la página.
      this.memoria = texto;
    }
  }
}

/** Devuelve null si el texto no sirve: dañado, de otra forma o viejo. */
function interpretar(texto: string | null): DatosDemo | null {
  try {
    const datos = JSON.parse(texto ?? 'null') as DatosDemo | null;
    if (!datos) return null;
    const listas = [
      datos.reservas,
      datos.mensajes,
      datos.clientes,
      datos.bicicletas,
      datos.ordenes,
      datos.accesos,
    ];
    const edad = Date.now() - Date.parse(datos.creado);
    const vigente = edad >= 0 && edad < DIAS_VIGENTES * 86_400_000;
    return listas.every(Array.isArray) && vigente ? datos : null;
  } catch {
    return null;
  }
}
