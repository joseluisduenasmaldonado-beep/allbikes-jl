import { Pipe, PipeTransform } from '@angular/core';

const FECHA_HORA = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeStyle: 'short' });
const FECHA = new Intl.DateTimeFormat('es-CO', { dateStyle: 'medium', timeZone: 'UTC' });
const PESOS = new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });

/** "17 dic 2026, 3:45 p. m." a partir de una fecha ISO o DATETIME de MySQL. */
@Pipe({ name: 'fechaHora' })
export class FechaHoraPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    if (!valor) return '—';
    const fecha = new Date(valor);
    return Number.isNaN(fecha.getTime()) ? valor : FECHA_HORA.format(fecha);
  }
}

/** "17 dic 2026" a partir de una fecha AAAA-MM-DD (sin desfase por zona horaria). */
@Pipe({ name: 'fecha' })
export class FechaPipe implements PipeTransform {
  transform(valor: string | null | undefined): string {
    if (!valor) return '—';
    const fecha = new Date(`${valor.slice(0, 10)}T00:00:00Z`);
    return Number.isNaN(fecha.getTime()) ? valor : FECHA.format(fecha);
  }
}

/** "45 min", "1 h 30 min" o "2 h" a partir de los minutos. */
@Pipe({ name: 'duracion' })
export class DuracionPipe implements PipeTransform {
  transform(minutos: number): string {
    const horas = Math.floor(minutos / 60);
    const resto = minutos % 60;
    return [horas && `${horas} h`, resto && `${resto} min`].filter(Boolean).join(' ');
  }
}

/** "$ 120.000" a partir de un número o del texto que devuelve MySQL para DECIMAL. */
@Pipe({ name: 'pesos' })
export class PesosPipe implements PipeTransform {
  transform(valor: string | number | null | undefined): string {
    const numero = Number(valor ?? 0);
    return Number.isFinite(numero) ? PESOS.format(numero) : String(valor);
  }
}
