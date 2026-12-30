import { inject } from '@angular/core';
import { Version } from '../app/core/models/version.model';
import { apiDemoInterceptor } from './api-demo.interceptor';
import { MarcaDemo } from './marca-demo';
import { AvisoFormularioDemoComponent } from './piezas/aviso-formulario';
import { BarraDemoComponent } from './piezas/barra';
import { ClaveDemoComponent } from './piezas/clave';
import { EntradaDemoComponent } from './piezas/entrada';
import { PieDemoComponent } from './piezas/pie';

/** Versión de demostración: reemplaza a src/app/version.ts en `npm run build:demo`. */
export const VERSION_ACTUAL: Version = {
  interceptores: [apiDemoInterceptor],
  prefijoTitulo: 'Demostración · ',
  ficha: () => inject(MarcaDemo).ficha,
  piezas: {
    barra: BarraDemoComponent,
    avisoFormulario: AvisoFormularioDemoComponent,
    entrada: EntradaDemoComponent,
    clave: ClaveDemoComponent,
    pie: PieDemoComponent,
  },
};
