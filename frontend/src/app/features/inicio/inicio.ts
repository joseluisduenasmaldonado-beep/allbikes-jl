import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICIOS } from '../../core/data/servicios';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { ContactoComponent } from '../contacto/contacto';
import { ReservasComponent } from '../reservas/reservas';

@Component({
  selector: 'app-inicio',
  imports: [ReservasComponent, ContactoComponent, RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
/** Página pública del taller: servicios, reservas, contacto y ubicación. */
export class InicioComponent {
  private readonly seleccionado = inject(ServicioSeleccionadoService);

  protected readonly servicios = SERVICIOS;
  protected readonly anio = new Date().getFullYear();

  protected irAReservas(servicio: string): void {
    this.seleccionado.seleccionar(servicio);
    document.getElementById('reservas')?.scrollIntoView({ behavior: 'smooth' });
  }
}
