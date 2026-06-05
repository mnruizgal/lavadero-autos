// Utilidades compartidas: combinar clases Tailwind, formatear moneda, fechas y zona horaria
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

const TZ_ARGENTINA = "America/Argentina/Buenos_Aires";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Formatea número como moneda argentina: $ 1.234,56
export function formatearMoneda(monto: number): string {
  return new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    minimumFractionDigits: 2,
  }).format(monto);
}

// Formatea fecha como DD/MM/AAAA — parsea string YYYY-MM-DD como fecha local (sin UTC)
export function formatearFecha(fecha: string | Date): string {
  if (typeof fecha === "string" && /^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
    const [y, m, d] = fecha.split("-").map(Number);
    const local = new Date(y, m - 1, d);
    return local.toLocaleDateString("es-AR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  }
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return d.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

// Formatea hora como HH:MM
export function formatearHora(hora: string): string {
  return hora.slice(0, 5);
}

// Obtiene fecha actual en Argentina como YYYY-MM-DD
export function fechaHoyAR(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ_ARGENTINA,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// Link de WhatsApp: extrae solo dígitos del teléfono
export function linkWhatsApp(telefono: string): string {
  const digitos = telefono.replace(/\D/g, "");
  return `https://wa.me/${digitos}`;
}

// Obtiene hora actual en Argentina como HH:MM:SS
export function horaAhoraAR(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: TZ_ARGENTINA,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}
