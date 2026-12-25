-- Migración 002: usuarios con contraseña para el panel de administración.
--
--   * usuarios: quién puede entrar al panel. La contraseña se guarda con bcrypt (nunca en claro).
--     `sesion_version` se incrementa al cambiar la contraseña o desactivar al usuario: así se
--     invalidan todas las sesiones abiertas con la versión anterior.
--   * registro_accesos: cada intento de inicio de sesión (correcto o no), para detectar abusos.
--
-- Solo crea tablas nuevas; no toca los datos existentes. Aplícala con:
--   cd backend && npm run db:migrate
-- y crea el primer usuario con:
--   npm run usuarios -- crear

CREATE TABLE IF NOT EXISTS usuarios (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  nombre          VARCHAR(100) NOT NULL,
  email           VARCHAR(100) NOT NULL,
  password_hash   CHAR(60)     NOT NULL,
  activo          TINYINT(1)   NOT NULL DEFAULT 1,
  sesion_version  INT          NOT NULL DEFAULT 0,
  ultimo_acceso   DATETIME     NULL,
  created_at      DATETIME     DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_usuarios_email (email)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS registro_accesos (
  id          BIGINT AUTO_INCREMENT PRIMARY KEY,
  usuario_id  INT          NULL,
  email       VARCHAR(100) NOT NULL,
  ip          VARCHAR(45)  NULL,
  exito       TINYINT(1)   NOT NULL,
  motivo      VARCHAR(30)  NOT NULL,
  created_at  DATETIME     DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_registro_accesos_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios (id) ON DELETE SET NULL,
  INDEX idx_registro_accesos_fecha (created_at)
) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
