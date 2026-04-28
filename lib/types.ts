// Tipos de filas de la base de datos (espejan tablas Supabase)
import type {
  CategoriaServicio,
  TipoVehiculo,
  MetodoPago,
  EstadoTrabajo,
  EstadoTurno,
  CategoriaGasto,
} from "./constants";

export interface Servicio {
  id: string;
  nombre: string;
  precio: number;
  categoria: CategoriaServicio;
  activo: boolean;
}

export interface Empleado {
  id: string;
  nombre: string;
  telefono: string | null;
  sueldo: number;
  activo: boolean;
  created_at: string;
}

export interface PagoEmpleado {
  id: string;
  empleado_id: string;
  fecha: string;
  monto: number;
  descripcion: string | null;
  created_at: string;
}

export interface ClienteCuenta {
  id: string;
  nombre: string;
  telefono: string | null;
  saldo: number;
  created_at: string;
}

export interface MovimientoCuenta {
  id: string;
  cliente_id: string;
  trabajo_id: string | null;
  fecha: string;
  monto: number;
  tipo: "cargo" | "pago";
  descripcion: string | null;
  created_at: string;
}

export interface Turno {
  id: string;
  fecha: string;
  hora: string;
  nombre_cliente: string;
  telefono: string | null;
  servicio_id: string | null;
  tipo_vehiculo: TipoVehiculo | null;
  patente: string | null;
  observaciones: string | null;
  estado: EstadoTurno;
  created_at: string;
}

export interface Trabajo {
  id: string;
  turno_id: string | null;
  fecha: string;
  hora: string;
  tipo_vehiculo: TipoVehiculo;
  patente: string | null;
  servicio_id: string;
  precio_cobrado: number;
  metodo_pago: MetodoPago;
  empleado_id: string | null;
  observaciones: string | null;
  estado: EstadoTrabajo;
  created_at: string;
}

export interface Gasto {
  id: string;
  fecha: string;
  descripcion: string;
  monto: number;
  categoria: CategoriaGasto;
  created_at: string;
}
