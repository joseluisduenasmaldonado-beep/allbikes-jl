import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { MensajeRecibido } from '../../../core/models/admin.model';
import { mensajeDeError } from '../../../core/models/api.model';
import { FechaHoraPipe } from '../../../core/pipes/formato.pipes';
import { ContactoService } from '../../../core/services/contacto.service';

@Component({
  selector: 'app-mensajes',
  imports: [FechaHoraPipe],
  template: `
    <div class="admin-titulo">
      <h1>Mensajes de contacto</h1>
      <button type="button" class="btn" (click)="cargar()">Actualizar</button>
    </div>
    @if (error(); as mensaje) {
      <p class="form-msg form-msg--error" role="alert">{{ mensaje }}</p>
    }
    @if (cargando()) {
      <p class="muted" role="status">Cargando mensajes…</p>
    } @else {
      <ul class="admin-lista" aria-label="Mensajes recibidos">
        @for (m of mensajes(); track m.id) {
          <li class="admin-item">
            <div class="admin-item__principal">
              <strong class="admin-item__nombre">{{ m.name }}</strong>
              <a class="admin-item__enlace" [href]="'mailto:' + m.email">{{ m.email }}</a>
              <p class="admin-item__texto">{{ m.message }}</p>
              <span class="muted admin-item__fecha">{{ m.created_at | fechaHora }}</span>
            </div>
          </li>
        } @empty {
          <li class="muted">No hay mensajes.</li>
        }
      </ul>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MensajesComponent implements OnInit {
  private readonly api = inject(ContactoService);

  protected readonly mensajes = signal<MensajeRecibido[]>([]);
  protected readonly cargando = signal(true);
  protected readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  protected cargar(): void {
    this.cargando.set(true);
    this.error.set(null);
    this.api.listar().subscribe({
      next: (lista) => {
        this.mensajes.set(lista);
        this.cargando.set(false);
      },
      error: (err: unknown) => {
        this.cargando.set(false);
        this.error.set(mensajeDeError(err, 'No se pudieron cargar los mensajes.'));
      },
    });
  }
}
