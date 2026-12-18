import { Routes } from '@angular/router';
import { InicioComponent } from './features/inicio/inicio';

export const routes: Routes = [
  { path: '', component: InicioComponent, title: 'All Bikes JL — Taller de bicicletas' },
  // El panel se descarga solo cuando alguien entra en /admin (carga diferida).
  { path: 'admin', loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES) },
  { path: '**', redirectTo: '' },
];
