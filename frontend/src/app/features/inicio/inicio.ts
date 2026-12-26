import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NegocioService } from '../../core/services/negocio.service';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { VERSION } from '../../core/services/version.token';
import { ContactoComponent } from '../contacto/contacto';
import { ReservasComponent } from '../reservas/reservas';

/** Página pública del taller: servicios, reservas, contacto y ubicación. */
@Component({
  selector: 'app-inicio',
  imports: [NgComponentOutlet, ReservasComponent, ContactoComponent, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioComponent {
  private readonly seleccionado = inject(ServicioSeleccionadoService);

  protected readonly negocio = inject(NegocioService);
  protected readonly ficha = this.negocio.ficha;
  protected readonly pieVersion = inject(VERSION).piezas.pie ?? null;
  protected readonly anio = new Date().getFullYear();

  protected irAReservas(servicio: string): void {
    this.seleccionado.seleccionar(servicio);
    document.getElementById('reservas')?.scrollIntoView({ behavior: 'smooth' });
  }
}
