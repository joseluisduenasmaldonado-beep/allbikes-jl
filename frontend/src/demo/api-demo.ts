import { Injectable, inject } from '@angular/core';
import { validarBicicleta } from '../../../backend/src/validators/bicicletas.validator';
import { validarCliente } from '../../../backend/src/validators/clientes.validator';
import { validarContacto } from '../../../backend/src/validators/contacto.validator';
import {
  validarEstadoOrden,
  validarOrden,
} from '../../../backend/src/validators/ordenes.validator';
import {
  validarEstadoReserva,
  validarReserva,
} from '../../../backend/src/validators/reservas.validator';
import {
  DatosBicicleta,
  DatosCliente,
  DatosOrden,
  EstadoOrden,
  Sesion,
} from '../app/core/models/admin.model';
import { MensajeContacto } from '../app/core/models/contacto.model';
import { EstadoReserva, NuevaReserva } from '../app/core/models/reserva.model';
import { AlmacenDemo } from './almacen-demo';
import { USUARIO_DEMO } from './datos-iniciales';

/** Error con el estado HTTP y el mensaje que daría el servidor. */
export class ErrorDemo extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

export interface Respuesta {
  estado: number;
  cuerpo: unknown;
}

export const CLAVE_NO_DISPONIBLE =
  'En la demostración no hay contraseñas. En la versión instalada, cada usuario cambia la suya aquí.';

const HORAS_SESION = 8;
const ASOCIADOS = 'No se puede eliminar porque tiene registros asociados.';
const SIN_RELACION = 'Alguno de los registros relacionados no existe.';

/** Repite en el navegador lo que hacen los controladores y repositorios del backend. */
@Injectable({ providedIn: 'root' })
export class ApiDemo {
  private readonly almacen = inject(AlmacenDemo);

  responder(metodo: string, ruta: string, cuerpo: unknown, conSesion: boolean): Respuesta {
    const [recurso, id, accion] = ruta.split('/');
    const orden = [metodo, recurso, id && (recurso === 'auth' ? id : ':id'), accion]
      .filter(Boolean)
      .join(' ');

    if (orden === 'POST reservas')
      return creado(this.crearReserva(cuerpo as NuevaReserva), 'Reserva creada.');
    if (orden === 'POST contacto')
      return creado(this.crearMensaje(cuerpo as MensajeContacto), 'Mensaje recibido.');
    if (orden === 'POST auth login') return bien(nuevaSesion());

    const gestion = this.gestion(orden, Number(id), cuerpo);
    if (!gestion) throw new ErrorDemo(404, 'Ruta no encontrada');
    if (!conSesion) throw new ErrorDemo(401, 'Inicia sesión para continuar.');
    return gestion();
  }

  /** Rutas que exigen sesión. */
  private gestion(orden: string, id: number, cuerpo: unknown): (() => Respuesta) | undefined {
    const estado = (cuerpo as { estado?: unknown } | null)?.estado;
    const rutas: Record<string, () => Respuesta> = {
      'GET reservas': () => bien(recientes(this.almacen.leer().reservas, (r) => r.created_at)),
      'PATCH reservas :id estado': () => this.cambiarEstadoReserva(id, estado),
      'DELETE reservas :id': () =>
        this.eliminar('reservas', id, 'Reserva no encontrada.', 'Reserva eliminada.'),

      'GET contacto': () => bien(recientes(this.almacen.leer().mensajes, (m) => m.created_at)),

      'GET clientes': () =>
        bien(this.almacen.leer().clientes.sort((a, b) => comparar(a.nombre, b.nombre))),
      'POST clientes': () =>
        creado(this.guardarCliente(null, cuerpo as DatosCliente), 'Cliente creado.'),
      'PUT clientes :id': () => {
        this.guardarCliente(id, cuerpo as DatosCliente);
        return mensaje('Cliente actualizado.');
      },
      'DELETE clientes :id': () =>
        this.eliminar('clientes', id, 'Cliente no encontrado.', 'Cliente eliminado.'),

      'GET bicicletas': () => bien(this.listarBicicletas()),
      'POST bicicletas': () =>
        creado(this.guardarBicicleta(null, cuerpo as DatosBicicleta), 'Bicicleta registrada.'),
      'PUT bicicletas :id': () => {
        this.guardarBicicleta(id, cuerpo as DatosBicicleta);
        return mensaje('Bicicleta actualizada.');
      },
      'DELETE bicicletas :id': () =>
        this.eliminar('bicicletas', id, 'Bicicleta no encontrada.', 'Bicicleta eliminada.'),

      'GET ordenes': () => bien(this.listarOrdenes()),
      'POST ordenes': () =>
        creado(this.crearOrden(cuerpo as DatosOrden), 'Orden de trabajo creada.'),
      'PATCH ordenes :id estado': () => this.cambiarEstadoOrden(id, estado),
      'DELETE ordenes :id': () =>
        this.eliminar('ordenes', id, 'Orden no encontrada.', 'Orden eliminada.'),

      'GET auth yo': () => bien(USUARIO_DEMO),
      'GET auth accesos': () => bien(this.almacen.leer().accesos),
      'POST auth cambiar-clave': () => {
        throw new ErrorDemo(403, CLAVE_NO_DISPONIBLE);
      },
    };
    return Object.hasOwn(rutas, orden) ? rutas[orden] : undefined;
  }

  private crearReserva(datos: NuevaReserva): number {
    exigir(validarReserva(datos));
    return this.almacen.cambiar(({ reservas }) => {
      const id = siguiente(reservas);
      reservas.push({
        id,
        name: datos.name.trim(),
        phone: datos.phone.trim(),
        email: datos.email.trim(),
        date: datos.date,
        time: datos.time ? `${datos.time}:00` : null,
        notes: opcional(datos.notes),
        estado: 'pendiente',
        services: datos.services.map((s) => s.trim()),
        created_at: ahora(),
      });
      return id;
    });
  }

  private cambiarEstadoReserva(id: number, estado: unknown): Respuesta {
    exigir(validarEstadoReserva(estado));
    this.almacen.cambiar(({ reservas }) => {
      buscar(reservas, id, 'Reserva no encontrada.').estado = estado as EstadoReserva;
    });
    return mensaje('Estado actualizado.');
  }

  private crearMensaje(datos: MensajeContacto): number {
    exigir(validarContacto(datos));
    return this.almacen.cambiar(({ mensajes }) => {
      const id = siguiente(mensajes);
      mensajes.push({
        id,
        name: datos.name.trim(),
        email: datos.email.trim(),
        message: datos.message.trim(),
        created_at: ahora(),
      });
      return id;
    });
  }

  private guardarCliente(id: number | null, datos: DatosCliente): number {
    exigir(validarCliente(datos));
    const campos = {
      nombre: datos.nombre.trim(),
      telefono: datos.telefono.trim(),
      email: opcional(datos.email),
    };
    return this.almacen.cambiar(({ clientes }) => {
      if (id !== null)
        return Object.assign(buscar(clientes, id, 'Cliente no encontrado.'), campos).id;
      const nuevo = { id: siguiente(clientes), ...campos, created_at: ahora() };
      clientes.push(nuevo);
      return nuevo.id;
    });
  }

  private listarBicicletas() {
    const { bicicletas, clientes } = this.almacen.leer();
    return bicicletas
      .map((b) => ({ ...b, cliente: buscar(clientes, b.cliente_id, SIN_RELACION).nombre }))
      .sort((a, b) => comparar(a.marca, b.marca) || comparar(a.modelo ?? '', b.modelo ?? ''));
  }

  private guardarBicicleta(id: number | null, datos: DatosBicicleta): number {
    exigir(validarBicicleta(datos));
    const campos = {
      cliente_id: Number(datos.cliente_id),
      marca: datos.marca.trim(),
      modelo: opcional(datos.modelo),
      color: opcional(datos.color),
      anio: datos.anio ?? null,
    };
    return this.almacen.cambiar(({ bicicletas, clientes }) => {
      exigirRelacion(clientes, campos.cliente_id);
      if (id !== null)
        return Object.assign(buscar(bicicletas, id, 'Bicicleta no encontrada.'), campos).id;
      const nueva = { id: siguiente(bicicletas), ...campos };
      bicicletas.push(nueva);
      return nueva.id;
    });
  }

  private listarOrdenes() {
    const bicicletas = new Map(this.listarBicicletas().map((b) => [b.id, b]));
    const completas = this.almacen.leer().ordenes.map((o) => {
      const { marca, modelo, cliente } = bicicletas.get(o.bicicleta_id)!;
      return { ...o, marca, modelo, cliente };
    });
    return recientes(completas, (o) => o.fecha_ingreso);
  }

  private crearOrden(datos: DatosOrden): number {
    exigir(validarOrden(datos));
    return this.almacen.cambiar(({ ordenes, bicicletas }) => {
      exigirRelacion(bicicletas, Number(datos.bicicleta_id));
      const id = siguiente(ordenes);
      ordenes.push({
        id,
        bicicleta_id: Number(datos.bicicleta_id),
        descripcion: datos.descripcion.trim(),
        estado: datos.estado || 'recibida',
        total: datos.total ?? 0,
        fecha_ingreso: ahora(),
        fecha_entrega: null,
      });
      return id;
    });
  }

  private cambiarEstadoOrden(id: number, estado: unknown): Respuesta {
    exigir(validarEstadoOrden(estado));
    this.almacen.cambiar(({ ordenes }) => {
      const orden = buscar(ordenes, id, 'Orden no encontrada.');
      orden.estado = estado as EstadoOrden;
      if (estado === 'entregada') orden.fecha_entrega = ahora();
    });
    return mensaje('Estado actualizado.');
  }

  private eliminar(
    tabla: 'reservas' | 'clientes' | 'bicicletas' | 'ordenes',
    id: number,
    noEncontrado: string,
    eliminado: string,
  ): Respuesta {
    this.almacen.cambiar((datos) => {
      buscar<{ id: number }>(datos[tabla], id, noEncontrado);
      const usado =
        (tabla === 'clientes' && datos.bicicletas.some((b) => b.cliente_id === id)) ||
        (tabla === 'bicicletas' && datos.ordenes.some((o) => o.bicicleta_id === id));
      if (usado) throw new ErrorDemo(409, ASOCIADOS);
      const posicion = datos[tabla].findIndex((fila) => fila.id === id);
      datos[tabla].splice(posicion, 1);
    });
    return mensaje(eliminado);
  }
}

const bien = (cuerpo: unknown): Respuesta => ({ estado: 200, cuerpo });
const mensaje = (message: string): Respuesta => bien({ message });
const creado = (id: number, message: string): Respuesta => ({
  estado: 201,
  cuerpo: { id, message },
});
const ahora = (): string => new Date().toISOString();
const opcional = (texto: string | null | undefined): string | null => texto?.trim() || null;
const comparar = (a: string, b: string): number => a.localeCompare(b, 'es');
const siguiente = (filas: { id: number }[]): number => Math.max(0, ...filas.map((f) => f.id)) + 1;

function exigir(error: string | null): void {
  if (error) throw new ErrorDemo(400, error);
}

function exigirRelacion(filas: { id: number }[], id: number): void {
  if (!filas.some((f) => f.id === id)) throw new ErrorDemo(400, SIN_RELACION);
}

function buscar<T extends { id: number }>(filas: T[], id: number, noEncontrado: string): T {
  const fila = filas.find((f) => f.id === id);
  if (!fila) throw new ErrorDemo(404, noEncontrado);
  return fila;
}

function recientes<T extends { id: number }>(filas: T[], fecha: (fila: T) => string): T[] {
  return [...filas].sort((a, b) => Date.parse(fecha(b)) - Date.parse(fecha(a)) || b.id - a.id);
}

function nuevaSesion(): Sesion {
  return {
    token: 'demostracion',
    expira: new Date(Date.now() + HORAS_SESION * 3_600_000).toISOString(),
    usuario: USUARIO_DEMO,
  };
}
