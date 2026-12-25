import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionService } from '../services/sesion.service';

/** Deja entrar al panel solo con sesión; si no, lleva a /admin/entrar y recuerda a dónde iba. */
export const sesionGuard: CanActivateFn = (_ruta, estado) => {
  if (inject(SesionService).activa()) return true;
  return inject(Router).createUrlTree(['/admin/entrar'], { queryParams: { volver: estado.url } });
};
