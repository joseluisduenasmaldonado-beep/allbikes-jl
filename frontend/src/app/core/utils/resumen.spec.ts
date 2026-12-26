import { EstadoOrden, Orden } from '../models/admin.model';
import { EstadoReserva, Reserva } from '../models/reserva.model';
import { fechaIso } from './fecha';
import { resumenDelDia } from './resumen';

const HOY = '2026-12-26';
const reserva = (id: number, date: string, time: string | null, estado: EstadoReserva) =>
  ({ id, date, time, estado }) as Reserva;
const orden = (id: number, estado: EstadoOrden) => ({ id, estado }) as Orden;
const ids = (lista: { id: number }[]) => lista.map((x) => x.id);

describe('resumenDelDia', () => {
  it('ordena las citas de hoy por hora y deja fuera las canceladas y las de otros días', () => {
    const r = resumenDelDia(
      [
        reserva(1, HOY, null, 'confirmada'),
        reserva(2, HOY, '15:30:00', 'pendiente'),
        reserva(3, HOY, '09:00:00', 'completada'),
        reserva(4, HOY, '08:00:00', 'cancelada'),
        reserva(5, '2026-12-27', '07:00:00', 'confirmada'),
      ],
      [],
      HOY,
    );
    expect(ids(r.hoy)).toEqual([3, 2, 1]);
  });

  it('en "por confirmar" solo cuenta las pendientes desde hoy, la más próxima primero', () => {
    const r = resumenDelDia(
      [
        reserva(1, '2026-12-30', '10:00:00', 'pendiente'),
        reserva(2, HOY, null, 'pendiente'),
        reserva(3, '2026-12-25', '10:00:00', 'pendiente'),
        reserva(4, '2026-12-28', '10:00:00', 'confirmada'),
      ],
      [],
      HOY,
    );
    expect(ids(r.porConfirmar)).toEqual([2, 1]);
  });

  it('separa las órdenes en proceso de las listas', () => {
    const r = resumenDelDia(
      [],
      [orden(1, 'lista'), orden(2, 'en_proceso'), orden(3, 'recibida'), orden(4, 'entregada')],
      HOY,
    );
    expect([ids(r.enProceso), ids(r.listas)]).toEqual([[2], [1]]);
  });
});

it('fechaIso usa el día local, también cerca de la medianoche', () => {
  expect(fechaIso(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  expect(fechaIso(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
});
