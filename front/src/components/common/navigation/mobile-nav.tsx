"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Pill, LogOut } from "lucide-react";
import { useAuth } from "@/src/hooks/use-auth";

const navItems = [
  { href: "/dashboard", label: "Accueil", icon: LayoutDashboard },
  { href: "/medications", label: "Médicaments", icon: Pill },
];

export function MobileNav() {
  const pathname = usePathname();
  const { logout } = useAuth();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return !navItems.some(
        (nav) => nav.href !== "/dashboard" && pathname.startsWith(nav.href),
      );
    }
    return pathname.startsWith(href);
  };

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200/60 pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-1 px-4 py-2 min-w-[64px] rounded-xl transition-colors ${
                active ? "text-teal-600" : "text-slate-400"
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {active && (
                  <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 bg-teal-600 rounded-full" />
                )}
              </div>
              <span className="text-xs font-medium">{item.label}</span>
            </Link>
          );
        })}
        <button
          onClick={logout}
          className="flex flex-col items-center gap-1 px-4 py-2 min-w-[64px] text-slate-400 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-xs font-medium">Quitter</span>
        </button>
      </div>
    </nav>
  );
}
