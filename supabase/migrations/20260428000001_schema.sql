-- Schema inicial: servicios, empleados, clientes, trabajos, turnos, movimientos, gastos

create extension if not exists "pgcrypto";

-- Catálogo de servicios
create table servicios (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  precio numeric(10,2) not null,
  categoria text not null check (categoria in ('exterior','completo','premium','tapizado','motor','otros')),
  activo boolean not null default true
);

-- Empleados
create table empleados (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text,
  sueldo numeric(10,2) not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

-- Pagos a empleados
create table pagos_empleados (
  id uuid primary key default gen_random_uuid(),
  empleado_id uuid not null references empleados(id),
  fecha date not null default current_date,
  monto numeric(10,2) not null,
  descripcion text,
  created_at timestamptz not null default now()
);

-- Clientes con cuenta corriente
create table clientes_cuenta (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  telefono text,
  saldo numeric(10,2) not null default 0,
  created_at timestamptz not null default now()
);

-- Turnos (agenda)
create table turnos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null,
  hora time not null,
  nombre_cliente text not null,
  telefono text,
  servicio_id uuid references servicios(id),
  tipo_vehiculo text check (tipo_vehiculo in ('auto','camioneta','moto','otro')),
  patente text,
  observaciones text,
  estado text not null default 'pendiente' check (estado in ('pendiente','confirmado','cancelado','convertido')),
  created_at timestamptz not null default now()
);

-- Trabajos del día
create table trabajos (
  id uuid primary key default gen_random_uuid(),
  turno_id uuid references turnos(id),
  fecha date not null default current_date,
  hora time not null default current_time,
  tipo_vehiculo text not null check (tipo_vehiculo in ('auto','camioneta','moto','otro')),
  patente text,
  servicio_id uuid not null references servicios(id),
  precio_cobrado numeric(10,2) not null,
  metodo_pago text not null check (metodo_pago in ('efectivo','transferencia','debito','credito','cuenta')),
  empleado_id uuid references empleados(id),
  observaciones text,
  estado text not null default 'pendiente' check (estado in ('pendiente','en_proceso','listo','entregado')),
  created_at timestamptz not null default now()
);

-- Movimientos de cuenta corriente
create table movimientos_cuenta (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references clientes_cuenta(id),
  trabajo_id uuid references trabajos(id),
  fecha date not null default current_date,
  monto numeric(10,2) not null,
  tipo text not null check (tipo in ('cargo','pago')),
  descripcion text,
  created_at timestamptz not null default now()
);

-- Gastos
create table gastos (
  id uuid primary key default gen_random_uuid(),
  fecha date not null default current_date,
  descripcion text not null,
  monto numeric(10,2) not null,
  categoria text not null check (categoria in ('insumos','limpieza','mantenimiento','varios')),
  created_at timestamptz not null default now()
);

-- Índices para performance en consultas frecuentes
create index trabajos_fecha_idx on trabajos(fecha);
create index trabajos_estado_idx on trabajos(estado);
create index trabajos_empleado_idx on trabajos(empleado_id);
create index turnos_fecha_idx on turnos(fecha);
create index movimientos_cliente_idx on movimientos_cuenta(cliente_id);
create index gastos_fecha_idx on gastos(fecha);
create index pagos_empleados_empleado_idx on pagos_empleados(empleado_id, fecha);

-- Trigger: actualizar saldo del cliente automáticamente
create or replace function actualizar_saldo_cliente() returns trigger as $$
begin
  if TG_OP = 'INSERT' then
    if NEW.tipo = 'cargo' then
      update clientes_cuenta set saldo = saldo - NEW.monto where id = NEW.cliente_id;
    else
      update clientes_cuenta set saldo = saldo + NEW.monto where id = NEW.cliente_id;
    end if;
  elsif TG_OP = 'DELETE' then
    if OLD.tipo = 'cargo' then
      update clientes_cuenta set saldo = saldo + OLD.monto where id = OLD.cliente_id;
    else
      update clientes_cuenta set saldo = saldo - OLD.monto where id = OLD.cliente_id;
    end if;
  end if;
  return null;
end;
$$ language plpgsql;

create trigger trg_actualizar_saldo_cliente
after insert or delete on movimientos_cuenta
for each row execute function actualizar_saldo_cliente();
