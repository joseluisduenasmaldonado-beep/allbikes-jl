import { HttpInterceptorFn } from '@angular/common/http';
import { Type } from '@angular/core';

/** Lo que puede cambiar entre la versión instalada y la demo pública. */
export interface Version {
  interceptores: HttpInterceptorFn[];
  /** Se antepone al título del navegador. */
  prefijoTitulo: string;
  /** Componentes que la demo agrega en lugares fijos de las pantallas. */
  piezas: {
    /** Encima de toda la aplicación. */
    barra?: Type<unknown>;
    /** Debajo de los formularios públicos. Recibe `enviado` y `seccion` del panel. */
    avisoFormulario?: Type<unknown>;
    /** Reemplaza el formulario de entrada. Recibe `destino`. */
    entrada?: Type<unknown>;
    /** Reemplaza el cambio de contraseña. */
    clave?: Type<unknown>;
    /** Al final del pie de página. */
    pie?: Type<unknown>;
  };
}
