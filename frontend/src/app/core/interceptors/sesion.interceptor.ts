import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SesionService } from '../services/sesion.service';

/**
 * Añade "Authorization: Bearer <token>" a las peticiones a nuestra API cuando hay sesión.
 * Nunca lo envía a otros dominios. Si el backend responde 401 (sesión caducada, contraseña
 * cambiada o usuario desactivado), cierra la sesión y lleva a la pantalla de entrada.
 */
export const sesionInterceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionService);
  const router = inject(Router);
  const esNuestraApi = req.url.startsWith(`${environment.apiUrl}/`);
  const esLogin = req.url === `${environment.apiUrl}/auth/login`;
  const token = esNuestraApi && !esLogin ? sesion.token() : null;

  const peticion = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(peticion).pipe(
    catchError((err: unknown) => {
      if (token && err instanceof HttpErrorResponse && err.status === 401) {
        sesion.cerrar();
        void router.navigate(['/admin/entrar'], { queryParams: { volver: router.url, motivo: 'caducada' } });
      }
      return throwError(() => err);
    }),
  );
};
