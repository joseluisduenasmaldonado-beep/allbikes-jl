import {
  DOCUMENT,
  Injectable,
  InjectionToken,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NEGOCIO } from '../../../negocio/ficha';
import { FichaNegocio } from '../../../negocio/negocio.model';
import { esMapaDeGoogle, soloDigitos } from '../../../negocio/validar-ficha';
import { temaDesdeColor } from '../utils/color';
import { VERSION } from './version.token';

export const FICHA = new InjectionToken<FichaNegocio>('Ficha del negocio', {
  providedIn: 'root',
  factory: () => NEGOCIO,
});

export interface EnlaceContacto {
  etiqueta: string;
  texto: string;
  url: string;
}

/** Entrega la ficha a las pantallas y aplica sus colores a toda la aplicación. */
@Injectable({ providedIn: 'root' })
export class NegocioService {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly raiz = inject(DOCUMENT).documentElement;

  readonly ficha = inject(VERSION).ficha?.() ?? signal(inject(FICHA)).asReadonly();

  readonly contacto = computed<EnlaceContacto[]>(() => {
    const { telefono, whatsapp, correo } = this.ficha().contacto;
    const enlaces: EnlaceContacto[] = [];
    if (telefono)
      enlaces.push({
        etiqueta: 'Teléfono',
        texto: telefono,
        url: `tel:${telefono.replace(/[^\d+]/g, '')}`,
      });
    if (whatsapp)
      enlaces.push({
        etiqueta: 'WhatsApp',
        texto: whatsapp,
        url: `https://wa.me/${soloDigitos(whatsapp)}`,
      });
    if (correo) enlaces.push({ etiqueta: 'Correo', texto: correo, url: `mailto:${correo}` });
    return enlaces;
  });

  /** Dirección del mapa. Angular exige marcarla como segura: solo se hace si es de Google Maps. */
  readonly mapa = computed(() => {
    const { mapaUrl } = this.ficha();
    return esMapaDeGoogle(mapaUrl) ? this.sanitizer.bypassSecurityTrustResourceUrl(mapaUrl) : null;
  });

  constructor() {
    effect(() => {
      const tema = temaDesdeColor(this.ficha().colores);
      const variables = {
        '--primary': tema.principal,
        '--accent': tema.claro,
        '--on-primary': tema.sobrePrincipal,
        '--primary-text': tema.textoPrincipal,
        '--accent-text': tema.textoClaro,
      };
      for (const [nombre, valor] of Object.entries(variables))
        this.raiz.style.setProperty(nombre, valor);
    });
  }
}
