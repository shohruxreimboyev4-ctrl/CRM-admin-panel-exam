"use client";

import React from "react";
import Header, { UserType } from "@/components/Header";
import Sidebar from "@/components/Sidebar";
    
export default function MainShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: UserType | null;
}) {
  const [open, setOpen] = React.useState(true);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      <aside
        className={[
          "sticky top-0 h-dvh shrink-0 overflow-hidden",
          "border-r bg-background",
          open ? "w-[260px]" : "w-[76px]",
          "transition-[width] duration-200",
        ].join(" ")}
      >
        <Sidebar isOpen={open} />
      </aside>

      <div className="min-w-0 flex-1 overflow-hidden">
        <div className="sticky top-0 z-20">
          <Header user={user} onToggleSidebar={() => setOpen((v) => !v)} />
        </div>

        <main className="h-[calc(100dvh-56px)] overflow-y-auto p-4">
          {children}
        </main>
      </div>
    </div>
  );
}
