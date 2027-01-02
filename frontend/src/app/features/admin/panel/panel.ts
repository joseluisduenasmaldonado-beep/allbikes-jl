import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NegocioService } from '../../../core/services/negocio.service';
import { SesionService } from '../../../core/services/sesion.service';

/** Marco del panel: menú de secciones, usuario y botón para salir. */
@Component({
  selector: 'app-panel',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './panel.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelComponent {
  private readonly sesion = inject(SesionService);
  private readonly router = inject(Router);

  protected readonly ficha = inject(NegocioService).ficha;
  protected readonly usuario = this.sesion.usuario;
  protected readonly menuAbierto = signal(false);
  protected readonly secciones = [
    { ruta: 'resumen', texto: 'Hoy' },
    { ruta: 'reservas', texto: 'Reservas' },
    { ruta: 'mensajes', texto: 'Mensajes' },
    { ruta: 'clientes', texto: 'Clientes' },
    { ruta: 'bicicletas', texto: 'Bicicletas' },
    { ruta: 'ordenes', texto: 'Órdenes' },
    { ruta: 'cuenta', texto: 'Mi cuenta' },
  ];

  /** El enlace solo, por <base href>, abriría la portada: aquí se lleva el foco sin navegar. */
  protected saltar(evento: Event, contenido: HTMLElement): void {
    evento.preventDefault();
    contenido.focus();
  }

  protected cerrarMenu(boton: HTMLElement): void {
    if (!this.menuAbierto()) return;
    this.menuAbierto.set(false);
    boton.focus();
  }

  protected salir(): void {
    this.sesion.cerrar();
    void this.router.navigateByUrl('/admin/entrar');
  }
}
