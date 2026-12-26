import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NEGOCIO } from '../../negocio/ficha';
import { WHATSAPP_DESARROLLADOR } from '../contacto-desarrollador';
import { MarcaDemo } from '../marca-demo';

@Component({
  selector: 'app-pie-demo',
  template: `
    @if (enlace(); as url) {
      <a class="btn btn--accent" [href]="url" target="_blank" rel="noopener">
        Quiero uno para mi negocio<span class="sr-only"> (abre WhatsApp en otra pestaña)</span>
      </a>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PieDemoComponent {
  private readonly marca = inject(MarcaDemo).marca;

  protected readonly enlace = computed(() => {
    if (!WHATSAPP_DESARROLLADOR) return null;
    const marca = this.marca();
    const mensaje = marca
      ? `Hola, probé la demostración con mi negocio, ${marca.nombre} (${marca.ciudad}), y quiero uno así.`
      : `Hola, vi la demostración de ${NEGOCIO.nombre} y quiero algo así para mi negocio.`;
    return `https://wa.me/${WHATSAPP_DESARROLLADOR}?text=${encodeURIComponent(mensaje)}`;
  });
}
