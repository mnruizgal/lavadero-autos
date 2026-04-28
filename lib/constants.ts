// Constantes de dominio: categorías, estados y métodos de pago
export const CATEGORIAS_SERVICIO = [
  "exterior",
  "completo",
  "premium",
  "tapizado",
  "motor",
  "otros",
] as const;
export type CategoriaServicio = (typeof CATEGORIAS_SERVICIO)[number];

export const TIPOS_VEHICULO = ["auto", "camioneta", "moto", "otro"] as const;
export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number];

export const METODOS_PAGO = [
  "efectivo",
  "transferencia",
  "debito",
  "credito",
  "cuenta",
] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const ESTADOS_TRABAJO = ["pendiente", "en_proceso", "listo", "entregado"] as const;
export type EstadoTrabajo = (typeof ESTADOS_TRABAJO)[number];

export const ESTADOS_TURNO = ["pendiente", "confirmado", "cancelado", "convertido"] as const;
export type EstadoTurno = (typeof ESTADOS_TURNO)[number];

export const CATEGORIAS_GASTO = ["insumos", "limpieza", "mantenimiento", "varios"] as const;
export type CategoriaGasto = (typeof CATEGORIAS_GASTO)[number];

// Etiquetas para mostrar (capitalizadas y con tildes donde corresponde)
export const ETIQUETAS_METODO_PAGO: Record<MetodoPago, string> = {
  efectivo: "Efectivo",
  transferencia: "Transferencia",
  debito: "Débito",
  credito: "Crédito",
  cuenta: "Cuenta corriente",
};

export const ETIQUETAS_ESTADO_TRABAJO: Record<EstadoTrabajo, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  listo: "Listo",
  entregado: "Entregado",
};
