import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { of, throwError } from 'rxjs';
import { environment } from '../environments/environment';
import { ApiDemo, ErrorDemo } from './api-demo';

/** Responde las peticiones a la API con los datos del navegador: ninguna sale a la red. */
export const apiDemoInterceptor: HttpInterceptorFn = (req, next) => {
  const base = `${environment.apiUrl}/`;
  if (!req.url.startsWith(base)) return next(req);

  try {
    const { estado, cuerpo } = inject(ApiDemo).responder(
      req.method,
      req.url.slice(base.length),
      req.body ?? {},
      req.headers.has('Authorization'),
    );
    return of(new HttpResponse({ status: estado, body: cuerpo, url: req.url }));
  } catch (err) {
    const [status, error] =
      err instanceof ErrorDemo ? [err.estado, err.message] : [500, 'Error interno del servidor'];
    return throwError(() => new HttpErrorResponse({ status, error: { error }, url: req.url }));
  }
};
