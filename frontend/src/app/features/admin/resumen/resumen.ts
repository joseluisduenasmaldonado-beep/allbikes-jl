import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ESTADOS_RESERVA } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { EstadoReserva } from '../../../core/models/reserva.model';
import { CitaPipe, LlamarPipe } from '../../../core/pipes/formato.pipes';
import { OrdenesService } from '../../../core/services/ordenes.service';
import { ReservasService } from '../../../core/services/reservas.service';
import { fechaIso } from '../../../core/utils/fecha';
import { Resumen, resumenDelDia } from '../../../core/utils/resumen';

const DIA = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

/** Inicio del panel: lo que el taller debe atender hoy. */
@Component({
  selector: 'app-resumen',
  imports: [RouterLink, CitaPipe, LlamarPipe],
  templateUrl: './resumen.html',
  styleUrl: './resumen.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumenComponent implements OnInit {
  private readonly reservas = inject(ReservasService);
  private readonly ordenes = inject(OrdenesService);

  protected readonly dia = signal('');
  protected readonly resumen = signal<Resumen | null>(null);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  protected readonly taller = computed(() => {
    const r = this.resumen();
    if (!r) return [];
    return [
      {
        titulo: 'En proceso',
        estado: 'en_proceso',
        ordenes: r.enProceso,
        vacio: 'Nada en proceso.',
      },
      {
        titulo: 'Listas para entregar',
        estado: 'lista',
        ordenes: r.listas,
        vacio: 'No hay bicicletas esperando entrega.',
      },
    ];
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    const ahora = new Date();
    this.dia.set(DIA.format(ahora));
    this.cargando.set(true);
    this.error.set(null);
    forkJoin({ reservas: this.reservas.listar(), ordenes: this.ordenes.listar() }).subscribe({
      next: ({ reservas, ordenes }) => {
        this.resumen.set(resumenDelDia(reservas, ordenes, fechaIso(ahora)));
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudo cargar el resumen.'));
      },
    });
  }

  protected textoEstado(estado: EstadoReserva): string {
    return ESTADOS_RESERVA.find((e) => e.valor === estado)?.texto ?? estado;
  }
}
