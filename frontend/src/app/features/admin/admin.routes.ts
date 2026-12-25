import { Routes } from '@angular/router';
import { sesionGuard } from '../../core/guards/sesion.guard';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'entrar',
    loadComponent: () => import('./entrar/entrar').then((m) => m.EntrarComponent),
    title: 'Entrar · Panel All Bikes JL',
  },
  {
    path: '',
    loadComponent: () => import('./panel/panel').then((m) => m.PanelComponent),
    canActivate: [sesionGuard],
    canActivateChild: [sesionGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'reservas' },
      {
        path: 'reservas',
        loadComponent: () => import('./reservas/admin-reservas').then((m) => m.AdminReservasComponent),
        title: 'Reservas · Panel All Bikes JL',
      },
      {
        path: 'mensajes',
        loadComponent: () => import('./mensajes/mensajes').then((m) => m.MensajesComponent),
        title: 'Mensajes · Panel All Bikes JL',
      },
      {
        path: 'clientes',
        loadComponent: () => import('./clientes/clientes').then((m) => m.ClientesComponent),
        title: 'Clientes · Panel All Bikes JL',
      },
      {
        path: 'bicicletas',
        loadComponent: () => import('./bicicletas/bicicletas').then((m) => m.BicicletasComponent),
        title: 'Bicicletas · Panel All Bikes JL',
      },
      {
        path: 'ordenes',
        loadComponent: () => import('./ordenes/ordenes').then((m) => m.OrdenesComponent),
        title: 'Órdenes de trabajo · Panel All Bikes JL',
      },
      {
        path: 'cuenta',
        loadComponent: () => import('./cuenta/cuenta').then((m) => m.CuentaComponent),
        title: 'Mi cuenta · Panel All Bikes JL',
      },
    ],
  },
];
