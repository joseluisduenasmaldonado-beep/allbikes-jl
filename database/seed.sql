-- Datos de ejemplo para desarrollo. NO ejecutar en producción.
--   cd backend && npm run db:seed

INSERT INTO clientes (nombre, telefono, email) VALUES
  ('Ana Pérez',   '3001112233', 'ana@ejemplo.com'),
  ('Luis Gómez',  '3104445566', NULL),
  ('María Rojas', '3207778899', 'maria@ejemplo.com');

INSERT INTO bicicletas (cliente_id, marca, modelo, color, anio) VALUES
  (1, 'Trek',        'Marlin 5', 'Rojo',  2022),
  (2, 'Specialized', 'Rockhopper', 'Negro', 2021),
  (3, 'GW',          'Zebra',    'Azul',  2023);

INSERT INTO ordenes_trabajo (bicicleta_id, descripcion, estado, total) VALUES
  (1, 'Ajuste de frenos de disco y cambio de pastillas', 'en_proceso', 85000),
  (2, 'Mantenimiento general y lubricación',             'recibida',   60000),
  (3, 'Cambio de neumático trasero',                     'lista',      45000);

INSERT INTO reservas (name, phone, email, date, time, notes) VALUES
  ('Carlos Ruiz', '3015556677', 'carlos@ejemplo.com', '2026-12-20', '09:30', 'Frenos chillan al frenar');
INSERT INTO reserva_servicios (reserva_id, servicio) VALUES
  (LAST_INSERT_ID(), 'Ajuste de frenos');
