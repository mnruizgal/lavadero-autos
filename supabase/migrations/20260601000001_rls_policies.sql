-- Habilitar Row Level Security en todas las tablas
-- Solo usuarios autenticados pueden leer/escribir

alter table servicios enable row level security;
alter table empleados enable row level security;
alter table pagos_empleados enable row level security;
alter table clientes_cuenta enable row level security;
alter table turnos enable row level security;
alter table trabajos enable row level security;
alter table movimientos_cuenta enable row level security;
alter table gastos enable row level security;

-- Policies: acceso total para usuarios autenticados
create policy "auth_all" on servicios for all to authenticated using (true) with check (true);
create policy "auth_all" on empleados for all to authenticated using (true) with check (true);
create policy "auth_all" on pagos_empleados for all to authenticated using (true) with check (true);
create policy "auth_all" on clientes_cuenta for all to authenticated using (true) with check (true);
create policy "auth_all" on turnos for all to authenticated using (true) with check (true);
create policy "auth_all" on trabajos for all to authenticated using (true) with check (true);
create policy "auth_all" on movimientos_cuenta for all to authenticated using (true) with check (true);
create policy "auth_all" on gastos for all to authenticated using (true) with check (true);
