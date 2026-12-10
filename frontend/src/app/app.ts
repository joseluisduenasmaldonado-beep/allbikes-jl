import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { SERVICIOS } from './core/data/servicios';
import { ServicioSeleccionadoService } from './core/services/servicio-seleccionado.service';
import { ContactoComponent } from './features/contacto/contacto';
import { ReservasComponent } from './features/reservas/reservas';

@Component({
  selector: 'app-root',
  imports: [ReservasComponent, ContactoComponent],
  templateUrl: './app.html',
  styleUrl: './app.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  private readonly seleccionado = inject(ServicioSeleccionadoService);

  protected readonly servicios = SERVICIOS;
  protected readonly anio = new Date().getFullYear();

  protected irAReservas(servicio: string): void {
    this.seleccionado.seleccionar(servicio);
    document.getElementById('reservas')?.scrollIntoView({ behavior: 'smooth' });
  }
}
