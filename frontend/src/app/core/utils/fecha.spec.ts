import { textoCita, ultimaFechaCita } from './fecha';

describe('fechas de las citas', () => {
  const hoy = new Date(2027, 0, 2);

  it('escribe el día y la hora, y el año solo cuando cambia', () => {
    expect(textoCita('2027-01-03', '10:00:00', hoy)).toBe('dom 3 ene, 10:00');
    expect(textoCita('2026-12-31', null, hoy)).toBe('jue 31 dic 2026');
    expect(textoCita('sin fecha', null, hoy)).toBe('sin fecha');
  });

  it('acepta reservas hasta seis meses adelante, como el servidor', () => {
    expect(ultimaFechaCita(hoy)).toBe('2027-07-02');
  });
});
