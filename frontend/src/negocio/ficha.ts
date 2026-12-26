import type { FichaNegocio } from './negocio.model';

/**
 * Ficha del negocio: el único archivo que cambia para usar el sistema con otra marca.
 * Después de editarla, `npm run build` la valida y actualiza index.html.
 */
export const NEGOCIO: FichaNegocio = {
  id: 'allbikes',
  nombre: 'All Bikes JL',
  actividad: 'Taller de bicicletas',
  eslogan: 'Ofrecemos servicios profesionales para tu bicicleta.',
  descripcion:
    'Taller de bicicletas en Santa Rosa de Viterbo, Boyacá. Ajuste de frenos, cambios, neumáticos, mantenimiento y diagnóstico. Reserva tu cita en línea.',
  ciudad: 'Santa Rosa de Viterbo, Boyacá',
  colores: { principal: '#ff7a18', claro: '#ff9a3c' },
  imagenes: {
    portada: { archivo: 'bicicleta.jpg', alt: 'Bicicleta en el taller All Bikes JL' },
    taller: { archivo: 'bicicleta2.jpg', alt: 'Interior del taller All Bikes JL' },
  },
  servicios: [
    { nombre: 'Ajuste de frenos', descripcion: 'Ajuste completo de frenos de herradura o disco.' },
    {
      nombre: 'Cambio de neumáticos / Despinchado',
      descripcion: 'Cambio y reparación de neumáticos.',
    },
    { nombre: 'Ajuste de cambios', descripcion: 'Ajuste y mantenimiento de cambios.' },
    { nombre: 'Limpieza y mantenimiento', descripcion: 'Limpieza profunda y lubricación.' },
    { nombre: 'Diagnóstico general', descripcion: 'Revisión completa de tu bicicleta.' },
  ],
  contacto: {},
  credito: { nombre: 'NEW TECH' },
  mapaUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d211.55357707618657!2d-72.98329753254785!3d5.882345946723143!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1ses!2sco!4v1780101568650!5m2!1ses!2sco',
};
