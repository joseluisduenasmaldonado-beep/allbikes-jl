# All Bikes: un producto con ficha por negocio

Fecha: 25 de diciembre de 2026. Estado: aprobado el 26 de diciembre de 2026.

## Para qué

All Bikes pasa a ser una pieza de portafolio y una muestra de lo que hace NEW TECH. Una persona
interesada debe poder probarla sola desde un enlace, y lo que prueba debe ser el mismo sistema
que se instala si lo contrata, con el nombre de su negocio.

## Objetivos

1. Una demo pública que cualquiera use sin instalar nada, sin contraseña y sin riesgo.
2. Que cambiar de negocio sea llenar un archivo, sin buscar textos por el código.
3. Que demo y sistema real compartan pantallas y reglas: un solo código.
4. Que se vea terminada en computador y en celular.

## Fuera de alcance

- Una plataforma con varios negocios en la misma base, registro en línea o cobros.
- Editar la ficha desde el panel: la cambia quien instala.
- Adaptar bicicletas y órdenes a otros oficios. Un taller de motos es un ajuste pequeño; una
  barbería o un consultorio serían otro trabajo.
- Control de cupos u horarios disponibles, pagos y envío de correos.
- La tienda de crochet, que se trabaja después en su propio repositorio.

## Lo que no debe pasar

- Que alguien crea que la demo es un negocio real o que su reserva fue recibida.
- Que la demo toque la base real o pida datos personales verdaderos.
- Que el código de la demo o su entrada sin contraseña queden en la versión instalada.

## Formas consideradas

| Forma | A favor | En contra |
|---|---|---|
| **Un producto con ficha por negocio (elegida)** | Una mejora sirve para todos; cada cliente tiene su instalación y su base | Hay que ordenar el código antes |
| Copiar el proyecto por cliente | Rápido para el primero | Cada arreglo se repite por cliente |
| Plataforma para varios negocios | Es lo que más escala | Exige servidor, cobros y separar datos sin tener clientes todavía |

Jose eligió la primera. No impide pasar a la tercera más adelante.

## Cómo funciona

### Ficha del negocio

Un archivo con tipos, `frontend/src/negocio/ficha.ts`, es la única fuente de:

- nombre, eslogan, descripción y ciudad;
- logo, imágenes y color principal;
- servicios, cada uno con nombre, descripción, precio "desde" y duración;
- teléfono, WhatsApp, correo, horario y mapa (los vacíos no se muestran);
- crédito de quien lo desarrolla.

De ahí salen la página pública, los títulos del navegador, el panel, la pantalla de entrada, la
clave de sesión del navegador y el título y la descripción de `index.html`. Una prueba falla si
el nombre del negocio aparece escrito fuera de la ficha.

El servidor no necesita la ficha: guarda los servicios por nombre, igual que hoy. No hay cambios
en la base de datos.

### Dos versiones del mismo código

| | Instalada | Demo |
|---|---|---|
| Compilación | `npm run build` | `npm run build:demo` |
| Datos | API y MySQL | Navegador del visitante |
| Entrada al panel | Correo y contraseña | Botón "Probar el panel" |
| Dónde vive | Servidor del cliente | GitHub Pages |

En la demo, un interceptor responde las mismas rutas `/api/...` con datos guardados en el
navegador. Las pantallas y los servicios de Angular no cambian. Ese interceptor solo se incluye en la
compilación de demo, y una comprobación de la CI confirma que no está en la instalada.

La demo repite las reglas que el visitante puede notar: campos obligatorios, estados válidos y
no borrar lo que tiene registros dependientes. Los mensajes de error son los del servidor.

### Lo que ve el visitante en la demo

```
+--------------------------------------------------------------+
| Demostración. Los datos son ficticios y quedan en tu equipo.  |
| [Probar el panel] [Pruébalo con tu negocio] [Reiniciar]       |
+--------------------------------------------------------------+
| ALL BIKES JL          Servicios  Reservas  Contacto           |
|                                                               |
|  Tu bici, lista para rodar            [ imagen ]              |
|  [Reservar cita]  [Ver servicios]                             |
|                                                               |
|  Ajuste de frenos      Desde $ 25.000 · 45 min   Reservar     |
|  ...                                                          |
+--------------------------------------------------------------+
| Desarrollado por NEW TECH · Quiero uno para mi negocio        |
+--------------------------------------------------------------+
```

- **Reservar:** al enviar, se confirma que es una demostración y se ofrece ver esa reserva en
  el panel.
- **Probar el panel:** entra con un usuario ficticio. Hay clientes, bicicletas, órdenes y reservas
  de ejemplo con fechas cercanas al día de la visita.
- **Pruébalo con tu negocio:** pide nombre, ciudad y color, y cambia la página y el panel al momento. Solo
  se guarda en ese navegador. El color del texto se ajusta para que siempre se lea.
- **Reiniciar:** vuelve a los datos y la marca iniciales.
- **Mi cuenta:** en la demo explica que la contraseña se cambia en la versión instalada.

### Mejoras para las dos versiones

- Portada y servicios rediseñados, con precio y duración, y formulario de reserva más claro.
- Imágenes de menos de 200 KB cada una. La portada actual pesa 5,4 MB.
- Inicio del panel con el resumen del día: reservas de hoy, reservas por confirmar, órdenes en
  proceso y órdenes listas para entregar. Se calcula con los listados que ya entrega la API.
- La compilación falla si faltan las imágenes, para que no se repita el fallo del 25 de diciembre.

### Publicación

La demo se publica en GitHub Pages desde GitHub Actions cada vez que cambia `main`, si las
pruebas pasan. Requiere cambiar una vez la fuente de Pages de "rama" a "GitHub Actions". Los enlaces
directos, como `/admin/reservas`, deben abrir bien.

### Instalación para un cliente

`docs/INSTALAR-CLIENTE.md` explica el paso de demo a sistema real: repositorio privado del cliente,
ficha, base nueva con `db:schema`, `.env`, primer usuario, compilación, HTTPS, respaldos y la
lista "Pendiente antes de publicar" de `SECURITY.md`. Las mejoras del producto se llevan a cada
cliente actualizando su repositorio desde este.

## Condiciones

- Español en código y textos, no leer `.env`, no tocar la base real, cambios por PR.
- Accesibilidad WCAG AA y uso correcto desde 360 px de ancho.
- Sin dependencias nuevas en producción ni servicios de pago.
- La instalación actual de Jose debe seguir funcionando después de cada entrega.

## Entregas

Cada una es un PR que se puede probar y unir por separado:

1. **Ficha:** se reúne la marca. La página se ve igual que hoy. El precio y la duración de los servicios se
   agregan a la ficha en la entrega 3, junto con su diseño.
2. **Demo:** datos en el navegador, "Probar el panel", reinicio y publicación en Pages.
3. **Imagen y resumen del día:** rediseño, imágenes livianas y celular.
4. **Tu negocio y presentación:** personalización en la demo, README con capturas, descripción y enlace
   del repositorio, y guía de instalación.

## Cómo se comprueba

- Las pruebas actuales siguen pasando y se agregan las de la ficha, el interceptor de demo y el
  resumen.
- Las llamadas de cada servicio de Angular se prueban contra la demo.
- Recorrido completo en el navegador, en computador y en celular: reservar, entrar, mover una
  orden, personalizar y reiniciar.
- La versión instalada se prueba con una base temporal, que se borra al terminar.

## Decisiones de quien construye

- El aspecto exacto, dentro del tema oscuro y naranja actual.
- Los datos ficticios: nombres inventados, correos `@example.com` y teléfonos que no existan.
- Los precios y duraciones de ejemplo.

## Por definir con Jose

1. (Definido el 26 de diciembre) Contacto de NEW TECH para el botón "Quiero uno para mi negocio":
   está en `frontend/src/demo/contacto-desarrollador.ts`.
2. (Definido el 26 de diciembre) Las dos fotos se retiraron porque no eran propias. En su lugar hay
   ilustraciones hechas para el proyecto; cada negocio puede poner su foto en la ficha.
