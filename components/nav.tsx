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
  Droplets,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { salirAction } from "@/app/(dashboard)/logout-action";

const ITEMS = [
  { href: "/", label: "Inicio", icon: LayoutDashboard },
  { href: "/trabajos", label: "Trabajos", icon: Wrench },
  { href: "/agenda", label: "Agenda", icon: Calendar },
  { href: "/caja", label: "Caja", icon: Wallet },
  { href: "/servicios", label: "Servicios", icon: ListChecks },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/empleados", label: "Empleados", icon: UserCog },
];

export function Nav() {
  const pathname = usePathname();
  const esActivo = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      {/* Sidebar desktop */}
      <aside className="hidden md:flex md:fixed md:inset-y-0 md:left-0 md:w-60 md:flex-col md:bg-slate-900 md:text-white">
        {/* Brand */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-700/50">
          <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-sky-700">
            <Droplets className="w-5 h-5 text-white" />
          </div>
          <div>
            <span className="font-mono text-lg font-bold tracking-tight">Lavadero</span>
            <p className="text-[10px] text-slate-400 -mt-0.5 tracking-wide uppercase">Sistema</p>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex flex-col gap-0.5 flex-1 px-3 py-4">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all duration-200 cursor-pointer group",
                esActivo(href)
                  ? "bg-sky-700 text-white shadow-md shadow-sky-700/30 font-medium"
                  : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              )}
            >
              <Icon className={cn(
                "w-[18px] h-[18px] transition-transform duration-200",
                !esActivo(href) && "group-hover:scale-110"
              )} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 pb-4 border-t border-slate-700/50 pt-3">
          <form action={salirAction}>
            <button
              type="submit"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200 transition-all duration-200 cursor-pointer w-full"
            >
              <LogOut className="w-[18px] h-[18px]" />
              <span>Salir</span>
            </button>
          </form>
        </div>
      </aside>

      {/* Bottom bar mobile */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-slate-900 border-t border-slate-700/50 z-50 safe-area-pb">
        <div className="grid grid-cols-7">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center justify-center py-2 text-[10px] min-h-[56px] transition-colors duration-200 cursor-pointer relative",
                esActivo(href) ? "text-sky-400" : "text-slate-400"
              )}
            >
              {esActivo(href) && (
                <span className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-sky-400 rounded-full" />
              )}
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="leading-tight">{label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
