/** Todo lo que cambia de un negocio a otro. Los campos opcionales vacíos no se muestran. */
export interface FichaNegocio {
  /** Identificador corto para guardar datos en el navegador: minúsculas, números y guiones. */
  id: string;
  nombre: string;
  /** Qué es el negocio, en pocas palabras. Sale en el título de la página. */
  actividad: string;
  eslogan: string;
  /** Resumen que muestran los buscadores y las redes al compartir el enlace. */
  descripcion: string;
  ciudad: string;
  /** Archivo dentro de src/assets. Sin logo se escribe el nombre. */
  logo?: string;
  colores: ColoresNegocio;
  /** Foto propia de la portada. Sin foto se muestra la ilustración del proyecto. */
  portada?: ImagenNegocio;
  servicios: readonly ServicioNegocio[];
  contacto: ContactoNegocio;
  horario?: string;
  /** Enlace de Google Maps > Compartir > Insertar un mapa (solo la dirección, sin <iframe>). */
  mapaUrl?: string;
  /** Para muestras sin dirección real: dibuja un croquis con el aviso "Ubicación de ejemplo". */
  ubicacionEjemplo?: boolean;
  /** Quien desarrolla el sitio, para el pie de página. */
  credito?: { nombre: string; url?: string };
}

/** Colores en formato #rrggbb. Si falta `claro`, se calcula a partir del principal. */
export interface ColoresNegocio {
  principal: string;
  claro?: string;
}

export interface ImagenNegocio {
  /** Archivo dentro de src/assets, de 200 KB como máximo. */
  archivo: string;
  /** Descripción para quien no ve la imagen. */
  alt: string;
}

/** Parte de la bicicleta que se resalta en el dibujo del servicio. */
export type PiezaBicicleta = 'frenos' | 'llantas' | 'cambios' | 'transmision' | 'completa';

export interface ServicioNegocio {
  /** Se guarda en cada reserva (máximo 100 caracteres). */
  nombre: string;
  descripcion: string;
  /** Precio mínimo en pesos. */
  desde?: number;
  /** Duración aproximada. */
  minutos?: number;
  /** Sin pieza, el servicio se muestra sin dibujo. */
  pieza?: PiezaBicicleta;
}

export interface ContactoNegocio {
  telefono?: string;
  /** Con indicativo del país, por ejemplo "57 300 123 4567". */
  whatsapp?: string;
  correo?: string;
}
