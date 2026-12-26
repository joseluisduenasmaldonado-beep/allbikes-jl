import { Acceso, Bicicleta, Cliente, MensajeRecibido, Orden } from '../app/core/models/admin.model';
import { Reserva } from '../app/core/models/reserva.model';
import { ServicioNegocio } from '../negocio/negocio.model';

/** Las mismas tablas que usa el servidor; los nombres que vienen de un JOIN se agregan al leer. */
export interface DatosDemo {
  /** Fecha ISO en que se generaron. */
  creado: string;
  reservas: Reserva[];
  mensajes: MensajeRecibido[];
  clientes: Cliente[];
  bicicletas: Omit<Bicicleta, 'cliente'>[];
  ordenes: Omit<Orden, 'cliente' | 'marca' | 'modelo'>[];
  accesos: Acceso[];
}

export const USUARIO_DEMO = { id: 1, nombre: 'Usuario de prueba', email: 'demo@example.com' };

/** Personas inventadas, correos @example.com y fechas alrededor del día de la visita. */
export function datosIniciales(hoy: Date, servicios: readonly ServicioNegocio[]): DatosDemo {
  const dia = (dias: number): string => {
    const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);
    const dos = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  };
  const haceHoras = (horas: number): string =>
    new Date(hoy.getTime() - horas * 3_600_000).toISOString();
  const servicio = (i: number): string => servicios[i % servicios.length].nombre;

  return {
    creado: hoy.toISOString(),
    reservas: [
      {
        id: 1,
        name: 'Camila Torres',
        phone: '555 010 0101',
        email: 'camila@example.com',
        date: dia(0),
        time: '09:00:00',
        notes: 'Llego diez minutos antes.',
        estado: 'confirmada',
        services: [servicio(0)],
        created_at: haceHoras(50),
      },
      {
        id: 2,
        name: 'Andrés Salcedo',
        phone: '555 010 0102',
        email: 'andres@example.com',
        date: dia(0),
        time: '15:30:00',
        notes: null,
        estado: 'pendiente',
        services: [...new Set([servicio(2), servicio(3)])],
        created_at: haceHoras(20),
      },
      {
        id: 3,
        name: 'Valentina Ríos',
        phone: '555 010 0103',
        email: 'valentina@example.com',
        date: dia(1),
        time: '10:00:00',
        notes: '¿Puedo esperar mientras la revisan?',
        estado: 'pendiente',
        services: [servicio(4)],
        created_at: haceHoras(3),
      },
      {
        id: 4,
        name: 'Julián Cárdenas',
        phone: '555 010 0104',
        email: 'julian@example.com',
        date: dia(3),
        time: null,
        notes: null,
        estado: 'confirmada',
        services: [servicio(1)],
        created_at: haceHoras(28),
      },
      {
        id: 5,
        name: 'Sofía Amaya',
        phone: '555 010 0105',
        email: 'sofia@example.com',
        date: dia(-1),
        time: '11:00:00',
        notes: null,
        estado: 'completada',
        services: [servicio(3)],
        created_at: haceHoras(96),
      },
      {
        id: 6,
        name: 'Mateo Galvis',
        phone: '555 010 0106',
        email: 'mateo@example.com',
        date: dia(-2),
        time: '16:00:00',
        notes: 'Tuve que viajar.',
        estado: 'cancelada',
        services: [servicio(0)],
        created_at: haceHoras(120),
      },
    ],
    mensajes: [
      {
        id: 1,
        name: 'Laura Benítez',
        email: 'laura@example.com',
        message: '¿Atienden los sábados por la tarde?',
        created_at: haceHoras(26),
      },
      {
        id: 2,
        name: 'Nicolás Vega',
        email: 'nicolas@example.com',
        message:
          'Hola, ¿cuánto tarda un mantenimiento completo? La necesito para el fin de semana.',
        created_at: haceHoras(5),
      },
    ],
    clientes: [
      {
        id: 1,
        nombre: 'Camila Torres',
        telefono: '555 010 0101',
        email: 'camila@example.com',
        created_at: haceHoras(900),
      },
      {
        id: 2,
        nombre: 'Diego Pardo',
        telefono: '555 010 0107',
        email: null,
        created_at: haceHoras(700),
      },
      {
        id: 3,
        nombre: 'Mariana Quintero',
        telefono: '555 010 0108',
        email: 'mariana@example.com',
        created_at: haceHoras(400),
      },
      {
        id: 4,
        nombre: 'Sofía Amaya',
        telefono: '555 010 0105',
        email: 'sofia@example.com',
        created_at: haceHoras(300),
      },
    ],
    bicicletas: [
      { id: 1, cliente_id: 1, marca: 'Trek', modelo: 'Marlin 5', color: 'Rojo', anio: 2022 },
      {
        id: 2,
        cliente_id: 2,
        marca: 'Specialized',
        modelo: 'Rockhopper',
        color: 'Negro',
        anio: 2021,
      },
      { id: 3, cliente_id: 3, marca: 'GW', modelo: 'Zebra', color: 'Azul', anio: 2023 },
      { id: 4, cliente_id: 4, marca: 'Giant', modelo: 'Escape 3', color: 'Gris', anio: 2020 },
    ],
    ordenes: [
      {
        id: 1,
        bicicleta_id: 1,
        descripcion: 'Ajuste de frenos de disco y cambio de pastillas',
        estado: 'en_proceso',
        total: 85000,
        fecha_ingreso: haceHoras(22),
        fecha_entrega: null,
      },
      {
        id: 2,
        bicicleta_id: 2,
        descripcion: 'Mantenimiento general y lubricación',
        estado: 'recibida',
        total: 60000,
        fecha_ingreso: haceHoras(4),
        fecha_entrega: null,
      },
      {
        id: 3,
        bicicleta_id: 3,
        descripcion: 'Cambio de neumático trasero',
        estado: 'lista',
        total: 45000,
        fecha_ingreso: haceHoras(47),
        fecha_entrega: null,
      },
      {
        id: 4,
        bicicleta_id: 4,
        descripcion: 'Limpieza profunda y ajuste de cambios',
        estado: 'entregada',
        total: 70000,
        fecha_ingreso: haceHoras(98),
        fecha_entrega: haceHoras(30),
      },
    ],
    accesos: [
      {
        id: 2,
        email: USUARIO_DEMO.email,
        ip: '192.0.2.10',
        exito: 1,
        motivo: 'ok',
        created_at: haceHoras(24),
      },
      {
        id: 1,
        email: 'otra.persona@example.com',
        ip: '192.0.2.77',
        exito: 0,
        motivo: 'usuario_inexistente',
        created_at: haceHoras(31),
      },
    ],
  };
}
