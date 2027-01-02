import { fechaIso } from '../app/core/utils/fecha';
import {
  HttpClient,
  HttpErrorResponse,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Observable, firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { sesionInterceptor } from '../app/core/interceptors/sesion.interceptor';
import { BicicletasService } from '../app/core/services/bicicletas.service';
import { ClientesService } from '../app/core/services/clientes.service';
import { ContactoService } from '../app/core/services/contacto.service';
import { OrdenesService } from '../app/core/services/ordenes.service';
import { ReservasService } from '../app/core/services/reservas.service';
import { SesionService } from '../app/core/services/sesion.service';
import { apiDemoInterceptor } from './api-demo.interceptor';

const RESERVA = {
  name: '  Prueba  ',
  phone: '555 010 0199',
  email: 'prueba@example.com',
  services: ['Ajuste de frenos'],
  date: fechaIso(new Date(Date.now() + 86_400_000)),
  time: '09:30',
  notes: ' ',
};
const BICICLETA = { marca: 'GW', modelo: 'Zebra', color: '', anio: 2024 };

/** Devuelve el estado y el mensaje con que falla una petición. */
async function fallo(peticion: Observable<unknown>): Promise<[number, string]> {
  try {
    await firstValueFrom(peticion);
  } catch (err) {
    if (err instanceof HttpErrorResponse) return [err.status, err.error.error];
    throw err;
  }
  throw new Error('La petición no falló.');
}

describe('apiDemoInterceptor con los servicios de la aplicación', () => {
  beforeEach(async () => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([sesionInterceptor, apiDemoInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    await firstValueFrom(TestBed.inject(SesionService).entrar('', ''));
  });

  // Ninguna petición debe salir a la red.
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    localStorage.clear();
    sessionStorage.clear();
  });

  it('reservas: crea, lista de la más nueva a la más vieja, cambia el estado y elimina', async () => {
    const api = TestBed.inject(ReservasService);
    const { id } = await firstValueFrom(api.crear(RESERVA));
    const [primera] = await firstValueFrom(api.listar());
    expect(primera).toMatchObject({
      id,
      name: 'Prueba',
      time: '09:30:00',
      notes: null,
      estado: 'pendiente',
      services: ['Ajuste de frenos'],
    });
    await firstValueFrom(api.cambiarEstado(id, 'confirmada'));
    expect((await firstValueFrom(api.listar())).find((r) => r.id === id)?.estado).toBe(
      'confirmada',
    );
    await firstValueFrom(api.eliminar(id));
    expect((await firstValueFrom(api.listar())).some((r) => r.id === id)).toBe(false);
    expect(await fallo(api.eliminar(id))).toEqual([404, 'Reserva no encontrada.']);
  });

  it('responde con los mensajes de validación del servidor', async () => {
    const reservas = TestBed.inject(ReservasService);
    expect(await fallo(reservas.crear({ ...RESERVA, services: [] }))).toEqual([
      400,
      'Selecciona al menos un servicio válido.',
    ]);
    expect(await fallo(reservas.crear({ ...RESERVA, date: '2027-02-30' }))).toEqual([
      400,
      'La fecha no es válida (formato AAAA-MM-DD).',
    ]);
    const [estado, mensaje] = await fallo(reservas.cambiarEstado(1, 'otra' as never));
    expect(estado).toBe(400);
    expect(mensaje).toContain('Estado no válido');
  });

  it('contacto: el mensaje enviado aparece de primero', async () => {
    const api = TestBed.inject(ContactoService);
    await firstValueFrom(
      api.enviar({ name: 'Prueba', email: 'prueba@example.com', message: ' Hola ' }),
    );
    expect((await firstValueFrom(api.listar()))[0]).toMatchObject({
      name: 'Prueba',
      message: 'Hola',
    });
  });

  it('clientes, bicicletas y órdenes: no borra lo que tiene registros asociados', async () => {
    const clientes = TestBed.inject(ClientesService);
    const bicicletas = TestBed.inject(BicicletasService);
    const ordenes = TestBed.inject(OrdenesService);
    const ASOCIADOS = [409, 'No se puede eliminar porque tiene registros asociados.'];

    const cliente = await firstValueFrom(
      clientes.crear({ nombre: 'Aaron', telefono: '555 010 0190', email: '' }),
    );
    expect((await firstValueFrom(clientes.listar()))[0]).toMatchObject({
      id: cliente.id,
      nombre: 'Aaron',
      email: null,
    });
    await firstValueFrom(
      clientes.actualizar(cliente.id, { nombre: 'Aarón Paz', telefono: '555 010 0190', email: '' }),
    );

    const bicicleta = await firstValueFrom(
      bicicletas.crear({ ...BICICLETA, cliente_id: cliente.id }),
    );
    expect(
      (await firstValueFrom(bicicletas.listar())).find((b) => b.id === bicicleta.id),
    ).toMatchObject({ cliente: 'Aarón Paz', color: null });
    await firstValueFrom(
      bicicletas.actualizar(bicicleta.id, { ...BICICLETA, cliente_id: cliente.id, color: 'Rojo' }),
    );

    const orden = await firstValueFrom(
      ordenes.crear({
        bicicleta_id: bicicleta.id,
        descripcion: 'Frenos',
        estado: 'recibida',
        total: 45000,
      }),
    );
    expect(await fallo(clientes.eliminar(cliente.id))).toEqual(ASOCIADOS);
    expect(await fallo(bicicletas.eliminar(bicicleta.id))).toEqual(ASOCIADOS);

    await firstValueFrom(ordenes.cambiarEstado(orden.id, 'entregada'));
    const guardada = (await firstValueFrom(ordenes.listar())).find((o) => o.id === orden.id);
    expect(guardada).toMatchObject({
      cliente: 'Aarón Paz',
      marca: 'GW',
      estado: 'entregada',
      total: 45000,
    });
    expect(guardada?.fecha_entrega).toBeTruthy();

    await firstValueFrom(ordenes.eliminar(orden.id));
    await firstValueFrom(bicicletas.eliminar(bicicleta.id));
    await firstValueFrom(clientes.eliminar(cliente.id));
  });

  it('rechaza relaciones que no existen', async () => {
    const NO_EXISTE = [400, 'Alguno de los registros relacionados no existe.'];
    expect(
      await fallo(TestBed.inject(BicicletasService).crear({ ...BICICLETA, cliente_id: 9999 })),
    ).toEqual(NO_EXISTE);
    expect(
      await fallo(
        TestBed.inject(OrdenesService).crear({
          bicicleta_id: 9999,
          descripcion: 'x',
          estado: 'recibida',
          total: 0,
        }),
      ),
    ).toEqual(NO_EXISTE);
  });

  it('cuenta: muestra accesos y no cambia la contraseña', async () => {
    const sesion = TestBed.inject(SesionService);
    expect((await firstValueFrom(sesion.accesos())).length).toBeGreaterThan(0);
    const [estado] = await fallo(sesion.cambiarClave('a', 'b'));
    expect(estado).toBe(403);
    expect(sesion.activa()).toBe(true);
  });

  it('protege la gestión igual que el servidor y no deja salir rutas desconocidas', async () => {
    TestBed.inject(SesionService).cerrar();
    expect((await fallo(TestBed.inject(ClientesService).listar()))[0]).toBe(401);
    expect((await fallo(TestBed.inject(ReservasService).listar()))[0]).toBe(401);
    await firstValueFrom(TestBed.inject(ReservasService).crear(RESERVA)); // pública
    const http = TestBed.inject(HttpClient);
    expect(await fallo(http.get(`${environment.apiUrl}/nada`))).toEqual([
      404,
      'Ruta no encontrada',
    ]);
  });

  it('deja pasar lo que no es de la API', () => {
    TestBed.inject(HttpClient).get('assets/algo.json').subscribe();
    TestBed.inject(HttpTestingController).expectOne('assets/algo.json').flush({});
  });
});
