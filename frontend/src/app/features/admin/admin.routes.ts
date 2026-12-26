import { Routes } from '@angular/router';
import { sesionGuard } from '../../core/guards/sesion.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'entrar',
    loadComponent: () => import('./entrar/entrar').then((m) => m.EntrarComponent),
    title: 'Entrar',
  },
  {
    path: '',
    loadComponent: () => import('./panel/panel').then((m) => m.PanelComponent),
    canActivate: [sesionGuard],
    canActivateChild: [sesionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'resumen' },
      {
        path: 'resumen',
        loadComponent: () => import('./resumen/resumen').then((m) => m.ResumenComponent),
        title: 'Resumen de hoy',
      },
      {
        path: 'reservas',
        loadComponent: () => import('./reservas/admin-reservas').then((m) => m.AdminReservasComponent),
        title: 'Reservas',
      },
      {
        path: 'mensajes',
        loadComponent: () => import('./mensajes/mensajes').then((m) => m.MensajesComponent),
        title: 'Mensajes',
      },
      {
        path: 'clientes',
        loadComponent: () => import('./clientes/clientes').then((m) => m.ClientesComponent),
        title: 'Clientes',
      },
      {
        path: 'bicicletas',
        loadComponent: () => import('./bicicletas/bicicletas').then((m) => m.BicicletasComponent),
        title: 'Bicicletas',
      },
      {
        path: 'ordenes',
        loadComponent: () => import('./ordenes/ordenes').then((m) => m.OrdenesComponent),
        title: 'Órdenes de trabajo',
      },
      {
        path: 'cuenta',
        loadComponent: () => import('./cuenta/cuenta').then((m) => m.CuentaComponent),
        title: 'Mi cuenta',
      },
    ],
  },
];
