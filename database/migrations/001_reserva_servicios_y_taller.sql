-- Migración 001: de la versión inicial (servicios en columna JSON) al esquema actual.
--
--   * reservas: añade `estado` y mueve `services` (JSON) a la tabla reserva_servicios.
--   * Crea las tablas de gestión del taller: clientes, bicicletas, ordenes_trabajo.
--
-- Requiere MySQL 8.0+ (JSON_TABLE). Las sentencias DDL de MySQL no son transaccionales:
-- haz un respaldo antes (mysqldump) y ejecútala una sola vez:
--   cd backend && npm run db:migrate -- ../database/migrations/001_reserva_servicios_y_taller.sql

ALTER TABLE reservas
  ADD COLUMN estado ENUM('pendiente', 'confirmada', 'completada', 'cancelada')
    NOT NULL DEFAULT 'pendiente' AFTER notes;

CREATE TABLE IF NOT EXISTS reserva_servicios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  reserva_id  INT          NOT NULL,
  servicio    VARCHAR(100) NOT NULL,
  CONSTRAINT fk_reserva_servicios_reserva
    FOREIGN KEY (reserva_id) REFERENCES reservas (id) ON DELETE CASCADE,
  INDEX idx_reserva_servicios_reserva (reserva_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO reserva_servicios (reserva_id, servicio)
SELECT r.id, jt.servicio
FROM reservas r,
     JSON_TABLE(r.services, '$[*]' COLUMNS (servicio VARCHAR(100) PATH '$')) AS jt;

ALTER TABLE reservas DROP COLUMN services;

CREATE TABLE IF NOT EXISTS clientes (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(100) NOT NULL,
  telefono    VARCHAR(20)  NOT NULL,
  email       VARCHAR(100) NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bicicletas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id  INT          NOT NULL,
  marca       VARCHAR(50)  NOT NULL,
  modelo      VARCHAR(50)  NULL,
  color       VARCHAR(30)  NULL,
  anio        SMALLINT     NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_bicicletas_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes (id) ON DELETE RESTRICT,
  INDEX idx_bicicletas_cliente (cliente_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ordenes_trabajo (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  bicicleta_id    INT           NOT NULL,
  descripcion     TEXT          NOT NULL,
  estado          ENUM('recibida', 'en_proceso', 'lista', 'entregada')
                  NOT NULL DEFAULT 'recibida',
  total           DECIMAL(10,2) NOT NULL DEFAULT 0,
  fecha_ingreso   DATETIME      DEFAULT CURRENT_TIMESTAMP,
  fecha_entrega   DATETIME      NULL,
  CONSTRAINT fk_ordenes_bicicleta
    FOREIGN KEY (bicicleta_id) REFERENCES bicicletas (id) ON DELETE RESTRICT,
  INDEX idx_ordenes_bicicleta (bicicleta_id),
  INDEX idx_ordenes_estado (estado)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
