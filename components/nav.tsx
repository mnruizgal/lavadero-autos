// Navegación: bottom bar en mobile, sidebar fijo en desktop
"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Wrench,
  Calendar,
  Wallet,
  ListChecks,
  Users,
  UserCog,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { salirAction } from "@/app/(dashboard)/logout-action";

const ITEMS = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/trabajos", label: "Trabajos", icon: Wrench },
  { href: "/agenda", label: "Agenda", icon: Calendar },
  { href: "/caja", label: "Caja", icon: Wallet },
  { href: "/servicios", label: "Servicios", icon: ListChecks },
  { href: "/cuentas", label: "Cuentas", icon: Users },
  { href: "/empleados", label: "Empleados", icon: UserCog },
];

export function Nav() {
  const pathname = usePathname();
  const esActivo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:w-60 md:flex-col md:bg-slate-900 md:text-white md:p-4">
        <div className="font-mono text-xl font-bold mb-8 px-2">Lavadero</div>
        <nav className="flex flex-col gap-1 flex-1">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors cursor-pointer",
                esActivo(href) ? "bg-sky-700 text-white" : "text-slate-300 hover:bg-slate-800"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <form action={salirAction}>
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-300 hover:bg-slate-800 transition-colors cursor-pointer w-full"
          >
            <LogOut className="w-5 h-5" />
            <span>Salir</span>
          </button>
        </form>
      </aside>

      {/* Bottom bar mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-900 text-white border-t border-slate-700 z-50">
        <div className="grid grid-cols-7 gap-0.5">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center py-2 text-[10px] min-h-[56px] transition-colors cursor-pointer",
                esActivo(href) ? "text-sky-400" : "text-slate-300"
              )}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
