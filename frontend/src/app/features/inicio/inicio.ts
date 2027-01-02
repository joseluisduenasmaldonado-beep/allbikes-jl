import { NgComponentOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DuracionPipe, PesosPipe } from '../../core/pipes/formato.pipes';
import { NegocioService } from '../../core/services/negocio.service';
import { ServicioSeleccionadoService } from '../../core/services/servicio-seleccionado.service';
import { VERSION } from '../../core/services/version.token';
import { DetallePiezaComponent } from '../../shared/bicicleta/detalle-pieza';
import { PaisajeComponent } from '../../shared/bicicleta/paisaje';
import { CroquisComponent } from '../../shared/croquis/croquis';
import { ContactoComponent } from '../contacto/contacto';
import { ReservasComponent } from '../reservas/reservas';

/** Página pública del taller: servicios, reservas, contacto y ubicación. */
@Component({
  selector: 'app-inicio',
  imports: [
    NgComponentOutlet,
    RouterLink,
    ReservasComponent,
    ContactoComponent,
    PaisajeComponent,
    CroquisComponent,
    DetallePiezaComponent,
    PesosPipe,
    DuracionPipe,
  ],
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

  protected readonly menuAbierto = signal(false);
  protected readonly secciones = [
    { id: 'servicios', texto: 'Servicios' },
    { id: 'reservas', texto: 'Reservas' },
    { id: 'contacto', texto: 'Contacto' },
    { id: 'ubicacion', texto: 'Ubicación' },
  ];

  protected cerrarMenu(boton: HTMLElement): void {
    if (!this.menuAbierto()) return;
    this.menuAbierto.set(false);
    boton.focus();
  }

  protected irAReservas(servicio: string): void {
    this.seleccionado.seleccionar(servicio);
    document.getElementById('reservas')?.scrollIntoView();
  }
}
