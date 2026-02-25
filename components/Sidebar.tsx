"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  ShieldCheck,
  GraduationCap,
  BookOpen,
  CreditCard,
  Settings,
  User,
  LogOut,
  Layers,
} from "lucide-react";

const navMain = [
  { href: "/", label: "Asosiy", icon: LayoutDashboard },
  { href: "/menagers", label: "Managerlar", icon: Users },
  { href: "/admins", label: "Adminlar", icon: ShieldCheck },
  { href: "/teachers", label: "Ustozlar", icon: GraduationCap },
  { href: "/students", label: "Studentlar", icon: Users },
  { href: "/groups", label: "Guruhlar", icon: Layers },
  { href: "/courses", label: "Kurslar", icon: BookOpen },
  { href: "/payment", label: "To'lovlar", icon: CreditCard },
];

const navOther = [
  { href: "/settings", label: "Sozlamalar", icon: Settings },
  { href: "/profile", label: "Profil", icon: User },
];

type SidebarProps = {
  isOpen: boolean;
  onLogout?: () => void;
};

export default function Sidebar({ isOpen, onLogout }: SidebarProps) {
  const pathname = usePathname();

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <aside
      className={cn(
        "relative h-screen shrink-0 bg-slate-50/50 dark:bg-slate-900/95 backdrop-blur-xl border-r border-slate-200 dark:border-slate-800 transition-[width] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)]",
        isOpen ? "w-72 min-w-[18rem]" : "w-0 overflow-hidden border-none",
      )}
    >
      <div className="flex h-20 items-center px-6 w-full min-w-0">
        <div className="flex items-center gap-3 w-full min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 shadow-lg shadow-indigo-500/30">
            <Layers className="text-white h-5 w-5" />
          </div>

          <div
            className={cn(
              "flex min-w-0 flex-col transition-opacity duration-300",
              !isOpen && "opacity-0",
            )}
          >
            <span className="truncate text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Admin CRM
            </span>
            <span className="truncate text-[10px] text-indigo-500 dark:text-indigo-400 font-bold uppercase tracking-widest">
              Core System
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col h-[calc(100vh-80px)] px-4 pb-6 w-full min-w-0">
        <div className="flex-1 space-y-8 pt-4 overflow-y-auto no-scrollbar w-full min-w-0">
          <div className="w-full min-w-0">
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              Asosiy Menu
            </p>

            <nav className="space-y-1 w-full min-w-0">
              {navMain.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative group flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 w-full min-w-0",
                      active
                        ? "bg-white/70 dark:bg-slate-800/70 text-indigo-600 dark:text-indigo-400"
                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200",
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.55)]" />
                    )}

                    <item.icon
                      className={cn(
                        "h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110",
                        active
                          ? "text-indigo-600 dark:text-indigo-400"
                          : "text-slate-400 dark:text-slate-500",
                      )}
                    />

                    <span className="flex-1 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="w-full min-w-0">
            <p className="px-4 mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 dark:text-slate-500">
              Tizim
            </p>

            <nav className="space-y-1 w-full min-w-0">
              {navOther.map((item) => {
                const active = isActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative group flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200 w-full min-w-0",
                      active
                        ? "bg-white/70 dark:bg-slate-800/70 text-indigo-600 dark:text-indigo-400"
                        : "text-slate-500 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200",
                    )}
                  >
                    {active && (
                      <span className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.55)]" />
                    )}

                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <button
            onClick={onLogout}
            type="button"
            className="group flex w-full items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors duration-200"
          >
            <LogOut className="h-5 w-5 shrink-0 group-hover:-translate-x-1 transition-transform" />
            <span className="truncate">Chiqish</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
