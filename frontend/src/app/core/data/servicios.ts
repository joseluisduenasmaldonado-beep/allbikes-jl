export interface ServicioTaller {
  nombre: string;
  descripcion: string;
}

/** Servicios que ofrece el taller. Única fuente para las tarjetas y el formulario de reservas. */
export const SERVICIOS: readonly ServicioTaller[] = [
  { nombre: 'Ajuste de frenos', descripcion: 'Ajuste completo de frenos de herradura o disco.' },
  { nombre: 'Cambio de neumáticos / Despinchado', descripcion: 'Cambio y reparación de neumáticos.' },
  { nombre: 'Ajuste de cambios', descripcion: 'Ajuste y mantenimiento de cambios.' },
  { nombre: 'Limpieza y mantenimiento', descripcion: 'Limpieza profunda y lubricación.' },
  { nombre: 'Diagnóstico general', descripcion: 'Revisión completa de tu bicicleta.' },
];
