import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { VERSION } from './core/services/version.token';

/** Contenedor de la aplicación: la página pública ("/") y el panel ("/admin"). */
@Component({
  selector: 'app-root',
  imports: [NgComponentOutlet, RouterOutlet],
  template: `
    <ng-container [ngComponentOutlet]="barra" />
    <router-outlet />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  protected readonly barra = inject(VERSION).piezas.barra ?? null;
}
