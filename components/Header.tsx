"use client";

import React, { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Moon,
  Sun,
  User as UserIcon,
  PanelLeft,
  LogOut,
  Settings,
  UserCircle,
  ChevronRight,
} from "lucide-react";

const titles: Record<string, string> = {
  "/": "Asosiy",
  "/menagers": "Managerlar",
  "/admins": "Adminlar",
  "/teachers": "Ustozlar",
  "/students": "Studentlar",
  "/groups": "Guruhlar",
  "/courses": "Kurslar",
  "/payment": "To'lovlar",
  "/settings": "Sozlamalar",
  "/profile": "Profil",
};

function getTitle(pathname: string) {
  const key = Object.keys(titles)
    .sort((a, b) => b.length - a.length)
    .find((k) => (k === "/" ? pathname === "/" : pathname.startsWith(k)));
  return key ? titles[key] : "Asosiy";
}

export type UserType = {
  _id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  image?: string | null;
};

type HeaderProps = {
  user: UserType | null;
  onToggleSidebar?: () => void;
};

export default function Header({ user, onToggleSidebar }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const isDark = theme === "dark";
  const current = getTitle(pathname);

  const breadcrumb = useMemo(() => {
    const base = "Asosiy";

    if (pathname === "/" || current === base) {
      return (
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {base}
          </span>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-2">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          {base}
        </span>
        <ChevronRight className="h-3 w-3 text-slate-300 dark:text-slate-600" />
        <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
          {current}
        </span>
      </div>
    );
  }, [pathname, current]);

  const BASE_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

  const displayName = user?.first_name
    ? `${user.first_name}${user.last_name ? " " + user.last_name : ""}`
    : "Admin";

  const displayRole = user?.role || "Administrator";

  const profileImg = useMemo(() => {
    if (!user?.image) return null;
    if (user.image.startsWith("http")) return user.image;
    if (!BASE_URL) return null;
    return `${BASE_URL}/${user.image}`;
  }, [user?.image, BASE_URL]);

  const onLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch (err) {
      console.error("Logout error", err);
    }
    router.replace("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/95 backdrop-blur-xl transition-colors duration-0">
      <div className="flex h-16 items-center justify-between px-4 lg:px-6">
        <div className="flex items-center gap-4">
          {onToggleSidebar && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggleSidebar}
              className="h-9 w-9 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400 transition-colors"
            >
              <PanelLeft className="h-5 w-5" />
            </Button>
          )}
          <div className="hidden sm:block select-none">{breadcrumb}</div>
        </div>

        {!mounted ? (
          <div className="flex items-center gap-3 animate-pulse">
            <div className="h-8 w-8 rounded-full bg-slate-200 dark:bg-slate-800" />
            <div className="h-8 w-20 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>
        ) : (
          <div className="flex items-center gap-2 sm:gap-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setTheme(isDark ? "light" : "dark")}
              className="h-9 w-9 rounded-lg hover:bg-slate-200/50 dark:hover:bg-slate-800/50 text-slate-500 dark:text-slate-400"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>

            <div className="h-6 w-[1px] bg-slate-200 dark:bg-slate-800 mx-1 hidden sm:block" />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="group flex items-center gap-2.5 rounded-lg p-1 pr-2 transition-all hover:bg-slate-200/50 dark:hover:bg-slate-800/50 focus:outline-none"
                >
                  <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg bg-indigo-600 shadow-sm ring-1 ring-white dark:ring-slate-700">
                    {profileImg ? (
                      <img
                        src={profileImg}
                        alt="Profile"
                        className="h-full w-full object-cover"
                        onError={(e) => (e.currentTarget.src = "")}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-white">
                        <UserIcon className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="hidden flex-col items-start text-left leading-tight md:flex">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                      {displayName}
                    </span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-indigo-500">
                      {displayRole}
                    </span>
                  </div>
                </button>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="end"
                className="w-52 mt-2 p-1.5 shadow-xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-in fade-in zoom-in-95 duration-200"
              >
                <DropdownMenuLabel className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  Hisob sozlamalari
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                <DropdownMenuItem
                  onClick={() => router.push("/profile")}
                  className="cursor-pointer flex items-center gap-2 px-2 py-2 text-sm rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <UserCircle className="h-4 w-4 opacity-70" />
                  <span>Profil</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => router.push("/settings")}
                  className="cursor-pointer flex items-center gap-2 px-2 py-2 text-sm rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  <Settings className="h-4 w-4 opacity-70" />
                  <span>Sozlamalar</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-100 dark:bg-slate-800" />
                <DropdownMenuItem
                  onClick={onLogout}
                  className="cursor-pointer flex items-center gap-2 px-2 py-2 text-sm rounded-md text-rose-500 focus:bg-rose-50 dark:focus:bg-rose-500/10 focus:text-rose-500 transition-colors"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Chiqish</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        )}
      </div>
    </header>
  );
}
