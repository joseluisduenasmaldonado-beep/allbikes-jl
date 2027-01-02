import { ChangeDetectionStrategy, Component, OnInit, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { ESTADOS_RESERVA } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { EstadoReserva, Reserva } from '../../../core/models/reserva.model';
import { CitaPipe, FechaHoraPipe, LlamarPipe } from '../../../core/pipes/formato.pipes';
import { ReservasService } from '../../../core/services/reservas.service';
import { fechaIso } from '../../../core/utils/fecha';
import { agendaDeReservas } from '../../../core/utils/resumen';
import { BotonEliminarComponent } from '../../../shared/boton-eliminar';

@Component({
  selector: 'app-admin-reservas',
  imports: [BotonEliminarComponent, CitaPipe, FechaHoraPipe, LlamarPipe],
  templateUrl: './admin-reservas.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminReservasComponent implements OnInit {
  private readonly api = inject(ReservasService);

  protected readonly estados = ESTADOS_RESERVA;
  protected readonly reservas = signal<Reserva[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);
  /** Filtro inicial: llega en la dirección, por ejemplo ?estado=pendiente. */
  readonly estado = input<string>();
  protected readonly filtro = linkedSignal<EstadoReserva | ''>(
    () => this.estados.find((e) => e.valor === this.estado())?.valor ?? '',
  );
  protected readonly visibles = computed(() => {
    const filtro = this.filtro();
    return filtro ? this.reservas().filter((r) => r.estado === filtro) : this.reservas();
  });

  protected readonly grupos = computed(() => {
    const { proximas, anteriores } = agendaDeReservas(this.visibles(), fechaIso());
    return [
      { titulo: 'Próximas', reservas: proximas },
      { titulo: 'Anteriores', reservas: anteriores },
    ].filter((g) => g.reservas.length);
  });

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.api.listar().subscribe({
      next: (lista) => {
        this.reservas.set(lista);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar las reservas.'));
      },
    });
  }

  protected filtrar(valor: string): void {
    this.filtro.set(valor as EstadoReserva | '');
  }

  protected cambiarEstado(reserva: Reserva, estado: string): void {
    const nuevo = estado as EstadoReserva;
    this.error.set(null);
    this.api.cambiarEstado(reserva.id, nuevo).subscribe({
      next: () => this.reservas.update((lista) => lista.map((r) => (r.id === reserva.id ? { ...r, estado: nuevo } : r))),
      error: (err: unknown) => {
        // Recarga para que el selector muestre el estado que de verdad quedó guardado.
        this.cargar();
        this.error.set(mensajeDeError(err, 'No se pudo cambiar el estado.'));
      },
    });
  }

  protected eliminar(reserva: Reserva): void {
    this.error.set(null);
    this.api.eliminar(reserva.id).subscribe({
      next: () => this.reservas.update((lista) => lista.filter((r) => r.id !== reserva.id)),
      error: (err: unknown) => this.error.set(mensajeDeError(err, 'No se pudo eliminar la reserva.')),
    });
  }
}
