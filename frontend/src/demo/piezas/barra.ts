import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AccesoDemo } from '../acceso-demo';
import { TuNegocioDemoComponent } from './tu-negocio';

@Component({
  selector: 'app-barra-demo',
  imports: [RouterLink, TuNegocioDemoComponent],
  template: `
    <aside class="barra" aria-label="Demostración">
      <p class="barra__texto">
        <strong>Demostración.</strong> Los datos son de ejemplo y lo que escribas se queda en este
        navegador.
      </p>
      <div class="barra__acciones">
        @if (enPanel()) {
          <a class="btn btn--tinta" routerLink="/">Ver la página</a>
        } @else {
          <button type="button" class="btn btn--tinta" (click)="acceso.entrar()">
            Probar el panel
          </button>
        }
        <app-tu-negocio-demo />
        <button type="button" class="btn" (click)="acceso.reiniciar()">Reiniciar</button>
      </div>
    </aside>
  `,
  styles: `
    .barra {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 0.5rem 1.5rem;
      padding: 0.6rem 1rem;
      background: var(--flor);
    }
    .barra__texto {
      margin: 0;
      font-size: 0.95rem;
    }
    .barra__acciones {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 0.5rem;
    }
    @media (max-width: 600px) {
      .barra {
        padding: 0.5rem 0.75rem;
      }
      .barra__texto {
        font-size: 0.85rem;
        line-height: 1.35;
      }
      .barra__acciones {
        gap: 0.35rem;
        font-size: 0.82rem;
        white-space: nowrap;
        --relleno-boton: 0.5rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarraDemoComponent {
  private readonly router = inject(Router);
  protected readonly acceso = inject(AccesoDemo);
  protected readonly enPanel = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => /^\/admin(?!\/entrar)/.test(e.urlAfterRedirects)),
    ),
    { initialValue: false },
  );
}
