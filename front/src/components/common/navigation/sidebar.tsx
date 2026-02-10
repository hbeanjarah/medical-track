"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, LayoutDashboard, Pill, LogOut } from "lucide-react";
import { useAuth } from "@/src/hooks/use-auth";

const navItems = [
  { href: "/dashboard", label: "Tableau de bord", icon: LayoutDashboard },
  { href: "/medications", label: "Médicaments", icon: Pill },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return !navItems.some(
        (nav) => nav.href !== "/dashboard" && pathname.startsWith(nav.href),
      );
    }
    return pathname.startsWith(href);
  };

  const initials =
    user?.firstName && user?.lastName
      ? `${user.firstName[0]}${user.lastName[0]}`
      : user?.email?.[0]?.toUpperCase() || "?";

  const displayName =
    user?.firstName || user?.email?.split("@")[0] || "Utilisateur";

  return (
    <aside className="hidden md:flex flex-col w-16 lg:w-64 bg-white border-r border-slate-200/60 h-screen sticky top-0 transition-all duration-200">
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-slate-200/60">
        <div className="w-9 h-9 bg-teal-600 rounded-xl flex items-center justify-center shrink-0">
          <Activity className="w-5 h-5 text-white" />
        </div>
        <span className="hidden lg:block font-bold text-slate-900 text-lg">
          MedTrack
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative ${
                active
                  ? "bg-teal-50 text-teal-700 font-medium"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-teal-600 rounded-r-full" />
              )}
              <Icon
                className={`w-5 h-5 shrink-0 ${active ? "text-teal-600" : ""}`}
              />
              <span className="hidden lg:block text-sm">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User profile */}
      <div className="px-3 py-4 border-t border-slate-200/60">
        <div className="flex items-center gap-3 px-3 py-2">
          <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center shrink-0">
            <span className="text-sm font-semibold text-teal-700">
              {initials}
            </span>
          </div>
          <div className="hidden lg:block flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">
              {displayName}
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-3 py-2.5 mt-1 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span className="hidden lg:block text-sm">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
}
