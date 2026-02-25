"use client";

import React from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  MoreHorizontal,
  Edit3,
  Trash2,
  Mail,
  UserCircle,
  ShieldCheck,
  UserCog,
} from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type Manager = {
  _id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  status?: string;
  holat?: string;
};

function normalizeStatus(input?: string) {
  const v = (input || "").toString().toLowerCase().trim();

  if (
    v.includes("bo'shat") ||
    v.includes("boshat") ||
    v.includes("ishdan") ||
    v.includes("nofaol")
  ) {
    return {
      label: "Bo'shatilgan",
      className:
        "bg-rose-500/10 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400 ring-rose-500/30",
      dot: "bg-rose-500",
    };
  }
  if (v.includes("ta'til") || v.includes("tatil")) {
    return {
      label: "Ta'tilda",
      className:
        "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 ring-amber-500/30",
      dot: "bg-amber-500",
    };
  }
  return {
    label: "Faol",
    className:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400 ring-emerald-500/30",
    dot: "bg-emerald-500",
  };
}

export default function MenagersClient({ rows }: { rows: Manager[] }) {
  const onEdit = (row: Manager) => alert(`Tahrirlash: ${row.first_name}`);
  const onDelete = (row: Manager) => alert(`O'chirish: ${row.first_name}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-[2rem] border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm overflow-hidden"
    >
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-50/50 border-b border-slate-100 dark:border-slate-800">
            <TableHead className="px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Xodim
            </TableHead>
            <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Email
            </TableHead>
            <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Rol
            </TableHead>
            <TableHead className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Holat
            </TableHead>
            <TableHead className="text-right px-6 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">
              Amallar
            </TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {rows.map((row, idx) => {
            const rawStatus = row?.status ?? row?.holat ?? "";
            const st = normalizeStatus(rawStatus);

            return (
              <motion.tr
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                key={row?._id || row?.email}
                className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800 transition-colors"
              >
                <TableCell className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
                      <UserCircle className="h-6 w-6" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 dark:text-slate-100 leading-tight">
                        {row?.first_name} {row?.last_name}
                      </span>
                      <span className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter mt-0.5">
                        ID: {row?._id?.slice(-6) || "N/A"}
                      </span>
                    </div>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                    <Mail className="h-3.5 w-3.5 opacity-60" />
                    <span className="text-sm font-medium">
                      {row?.email || "-"}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div className="flex items-center gap-2">
                    {row?.role?.toLowerCase().includes("admin") ? (
                      <ShieldCheck className="h-4 w-4 text-indigo-500" />
                    ) : (
                      <UserCog className="h-4 w-4 text-slate-400" />
                    )}
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                      {row?.role || "Manager"}
                    </span>
                  </div>
                </TableCell>

                <TableCell>
                  <div
                    className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ring-1 transition-all",
                      st.className,
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full animate-pulse",
                        st.dot,
                      )}
                    />
                    {st.label}
                  </div>
                </TableCell>

                <TableCell className="text-right px-6">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg hover:bg-white dark:hover:bg-slate-700 shadow-sm border border-transparent hover:border-slate-200 dark:hover:border-slate-600"
                      >
                        <MoreHorizontal className="h-4 w-4 text-slate-500" />
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent
                      align="end"
                      className="w-48 p-1.5 rounded-xl border-slate-200 dark:border-slate-800 shadow-xl"
                    >
                      <DropdownMenuItem
                        onClick={() => onEdit(row)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer"
                      >
                        <Edit3 className="h-4 w-4 text-slate-400" />
                        <span className="font-medium">Tahrirlash</span>
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => onDelete(row)}
                        className="flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer text-rose-500 focus:bg-rose-50 dark:focus:bg-rose-500/10 focus:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="font-medium">O'chirish</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </motion.tr>
            );
          })}

          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="py-20 text-center">
                <div className="flex flex-col items-center gap-2 opacity-40">
                  <UserCircle className="h-10 w-10" />
                  <p className="text-sm font-medium">
                    Hozircha managerlar mavjud emas
                  </p>
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </motion.div>
  );
}
