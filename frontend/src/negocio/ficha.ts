import type { FichaNegocio } from './negocio.model';

/**
 * Ficha del negocio: el único archivo que cambia para usar el sistema con otra marca.
 * Después de editarla, `npm run build` la valida y actualiza index.html.
 */
export const NEGOCIO: FichaNegocio = {
  id: 'allbikes',
  nombre: 'All Bikes JL',
  actividad: 'Taller de bicicletas',
  eslogan: 'Tu bici, lista para rodar',
  descripcion:
    'Taller de bicicletas en Santa Rosa de Viterbo, Boyacá. Ajuste de frenos, cambios, neumáticos, mantenimiento y diagnóstico. Reserva tu cita en línea.',
  ciudad: 'Santa Rosa de Viterbo, Boyacá',
  colores: { principal: '#ff7a18', claro: '#ff9a3c' },
  // Precios y duraciones de ejemplo.
  servicios: [
    {
      nombre: 'Ajuste de frenos',
      descripcion: 'Frenos de herradura o disco: centrado, tensión y revisión de pastillas.',
      desde: 25000,
      minutos: 45,
      pieza: 'frenos',
    },
    {
      nombre: 'Cambio de neumáticos / Despinchado',
      descripcion: 'Parche o cambio de neumático, y presión correcta para tu ruta.',
      desde: 12000,
      minutos: 30,
      pieza: 'llantas',
    },
    {
      nombre: 'Ajuste de cambios',
      descripcion: 'Que cada cambio entre a la primera, sin ruidos ni saltos de cadena.',
      desde: 30000,
      minutos: 45,
      pieza: 'cambios',
    },
    {
      nombre: 'Limpieza y mantenimiento',
      descripcion: 'Lavado, desengrase y lubricación de la transmisión.',
      desde: 45000,
      minutos: 90,
      pieza: 'transmision',
    },
    {
      nombre: 'Diagnóstico general',
      descripcion: 'Revisión completa y lista de lo que necesita, antes de gastar en repuestos.',
      desde: 15000,
      minutos: 20,
      pieza: 'completa',
    },
  ],
  contacto: {},
  credito: { nombre: 'NEW TECH' },
  mapaUrl:
    'https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d211.55357707618657!2d-72.98329753254785!3d5.882345946723143!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e1!3m2!1ses!2sco!4v1780101568650!5m2!1ses!2sco',
};
