import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ClaveAdminService } from '../services/clave-admin.service';

/**
 * Añade "Authorization: Bearer <clave>" a las peticiones a nuestra API cuando hay
 * una clave de administración en memoria. Nunca la envía a otros dominios.
 * Si el backend la rechaza (401), se olvida para volver a pedirla.
 */
export const claveAdminInterceptor: HttpInterceptorFn = (req, next) => {
  const claves = inject(ClaveAdminService);
  const clave = claves.clave();
  const esNuestraApi = req.url.startsWith(`${environment.apiUrl}/`);

  const peticion = clave && esNuestraApi
    ? req.clone({ setHeaders: { Authorization: `Bearer ${clave}` } })
    : req;

  return next(peticion).pipe(
    catchError((err: unknown) => {
      if (esNuestraApi && err instanceof HttpErrorResponse && err.status === 401) {
        claves.olvidar();
      }
      return throwError(() => err);
    }),
  );
};
