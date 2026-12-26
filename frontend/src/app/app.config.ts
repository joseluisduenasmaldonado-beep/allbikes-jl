import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { TitleStrategy, provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';
import { sesionInterceptor } from './core/interceptors/sesion.interceptor';
import { TituloStrategy } from './core/services/titulo.strategy';
import { VERSION_ACTUAL } from './version';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    { provide: TitleStrategy, useExisting: TituloStrategy },
    provideHttpClient(withFetch(), withInterceptors([sesionInterceptor, ...VERSION_ACTUAL.interceptores])),
  ],
};
