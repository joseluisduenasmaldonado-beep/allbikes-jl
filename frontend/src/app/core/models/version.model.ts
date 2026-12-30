import { HttpInterceptorFn } from '@angular/common/http';
import { Signal, Type } from '@angular/core';
import { FichaNegocio } from '../../../negocio/negocio.model';

/** Lo que puede cambiar entre la versión instalada y la demo pública. */
export interface Version {
  interceptores: HttpInterceptorFn[];
  /** Se antepone al título del navegador. */
  prefijoTitulo: string;
  /** Permite cambiar la ficha mientras se usa la aplicación. Se llama donde se puede usar inject(). */
  ficha?: () => Signal<FichaNegocio>;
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
