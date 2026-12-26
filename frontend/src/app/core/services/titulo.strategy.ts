import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { NegocioService } from './negocio.service';
import { VERSION } from './version.token';

/** Título de la pestaña: el negocio en la página pública; la sección y el negocio en el panel. */
@Injectable({ providedIn: 'root' })
export class TituloStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly negocio = inject(NegocioService);
  private readonly prefijo = inject(VERSION).prefijoTitulo;

  override updateTitle(estado: RouterStateSnapshot): void {
    const { nombre, actividad } = this.negocio.ficha();
    const seccion = this.buildTitle(estado);
    const titulo = seccion ? `${seccion} · Panel ${nombre}` : `${nombre} — ${actividad}`;
    this.title.setTitle(this.prefijo + titulo);
  }
}
