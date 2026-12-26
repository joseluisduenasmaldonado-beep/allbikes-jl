import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';
import { AccesoDemo } from '../acceso-demo';

@Component({
  selector: 'app-barra-demo',
  imports: [RouterLink],
  template: `
    <aside class="barra" aria-label="Demostración">
      <p class="barra__texto">
        <strong>Demostración.</strong> El negocio y los datos son de ejemplo. Lo que escribas se
        queda en este navegador.
      </p>
      <div class="barra__acciones">
        @if (enPanel()) {
          <a class="btn btn--accent" routerLink="/">Ver la página</a>
        } @else {
          <button type="button" class="btn btn--accent" (click)="acceso.entrar()">
            Probar el panel
          </button>
        }
        <button type="button" class="btn barra__reiniciar" (click)="acceso.reiniciar()">
          Reiniciar datos
        </button>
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
      background: var(--surface);
      border-bottom: 1px solid var(--primary-text);
    }
    .barra__texto {
      margin: 0;
      font-size: 0.95rem;
    }
    .barra__acciones {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }
    .barra .btn {
      font: inherit;
      font-size: 0.95rem;
    }
    .barra__reiniciar {
      color: var(--text);
      border-color: currentColor;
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
