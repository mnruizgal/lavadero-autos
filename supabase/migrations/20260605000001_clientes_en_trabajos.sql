-- Agregar campos de cliente a trabajos
ALTER TABLE trabajos ADD COLUMN nombre_cliente text;
ALTER TABLE trabajos ADD COLUMN telefono_cliente text;
ALTER TABLE trabajos ADD COLUMN modelo_vehiculo text;

-- Index para búsqueda/autocomplete de clientes
CREATE INDEX trabajos_nombre_cliente_idx ON trabajos(nombre_cliente);

-- Quitar "cuenta" del CHECK de metodo_pago
ALTER TABLE trabajos DROP CONSTRAINT trabajos_metodo_pago_check;
ALTER TABLE trabajos ADD CONSTRAINT trabajos_metodo_pago_check
  CHECK (metodo_pago IN ('efectivo','transferencia','debito','credito'));
