-- Esquema completo de la base de datos de All Bikes JL (instalación nueva).
-- Ejecutar con: cd backend && npm run db:schema  (crea la base DB_NAME si no existe)
-- Si la base ya existe con la versión anterior, usa database/migrations/.

-- ========== Página web pública ==========

CREATE TABLE IF NOT EXISTS reservas (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  phone       VARCHAR(20)  NOT NULL,
  email       VARCHAR(100) NOT NULL,
  date        DATE         NOT NULL,
  time        TIME         NULL,
  notes       TEXT         NULL,
  estado      ENUM('pendiente', 'confirmada', 'completada', 'cancelada')
              NOT NULL DEFAULT 'pendiente',
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS reserva_servicios (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  reserva_id  INT          NOT NULL,
  servicio    VARCHAR(100) NOT NULL,
  CONSTRAINT fk_reserva_servicios_reserva
    FOREIGN KEY (reserva_id) REFERENCES reservas (id) ON DELETE CASCADE,
  INDEX idx_reserva_servicios_reserva (reserva_id)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS contactos (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  name        VARCHAR(100) NOT NULL,
  email       VARCHAR(100) NOT NULL,
  message     TEXT         NOT NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ========== Gestión del taller ==========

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
