"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  MoreHorizontal,
  Phone,
  RefreshCw,
  Trash2,
  Calendar,
  ExternalLink,
  Filter,
  Users,
} from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

type StudentType = {
  _id?: string;
  id?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  phone_number?: string;
  groups_count?: number;
  groupsCount?: number;
  status?: string;
  holat?: string;
};

type StudentStatusFilter = "all" | "faol" | "tatilda" | "yakunlandi" | "nofaol";

type StatusUI = {
  label: string;
  class: string;
  dot: string;
};

type StudentsResponse =
  | StudentType[]
  | { data?: StudentType[]; students?: StudentType[]; message?: string };

function normalizeStatus(s?: string): StatusUI {
  const v = (s || "").toLowerCase();
  if (v.includes("faol"))
    return {
      label: "Faol",
      class: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
      dot: "bg-emerald-500",
    };
  if (v.includes("tatil"))
    return {
      label: "Ta'tilda",
      class: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
      dot: "bg-amber-500",
    };
  if (v.includes("yakun"))
    return {
      label: "Yakunladi",
      class: "bg-blue-500/10 text-blue-600 ring-blue-500/20",
      dot: "bg-blue-500",
    };
  return {
    label: "Nofaol",
    class: "bg-slate-500/10 text-slate-600 ring-slate-500/20",
    dot: "bg-slate-500",
  };
}

function getErrorMessage(e: unknown) {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "Xatolik yuz berdi";
}

async function safeJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function extractStudents(payload: StudentsResponse | null): StudentType[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.students || [];
}

export default function StudentsClient({ token }: { token: string | null }) {
  const API_BASE = "https://admin-crm.onrender.com";

  const [students, setStudents] = useState<StudentType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<StudentStatusFilter>("all");
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    group: "",
    phone: "",
  });

  async function loadStudents() {
    if (!token) return;
    try {
      setErr(null);
      setLoading(true);

      const params = new URLSearchParams();
      if (q) params.set("search", q);
      if (filter !== "all") params.set("status", filter);

      const res = await fetch(
        `${API_BASE}/api/student/get-all-students?${params.toString()}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await safeJson<StudentsResponse>(res);

      if (!res.ok) {
        const msg = data && !Array.isArray(data) ? data.message : undefined;
        throw new Error(msg || "Ma'lumotlarni yuklashda xatolik yuz berdi.");
      }

      setStudents(extractStudents(data));
    } catch (e: unknown) {
      setErr(
        getErrorMessage(e) || "Ma'lumotlarni yuklashda xatolik yuz berdi.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, filter]);

  const filtered = useMemo(() => {
    const query = q.toLowerCase();
    return students.filter((s) => {
      const fullName = `${s.first_name || ""} ${s.last_name || ""}`
        .toLowerCase()
        .trim();
      const phone = (s.phone || s.phone_number || "").toLowerCase();
      return fullName.includes(query) || phone.includes(query);
    });
  }, [students, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <span>Management</span>
            <span className="h-1 w-1 rounded-full bg-indigo-400" />
            <span className="text-indigo-500">Studentlar</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Talabalar <span className="text-indigo-600">Bazasi</span>
          </h1>
          {err ? (
            <p className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">
              {err}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => setSearchOpen(true)}
            className="h-12 w-12 rounded-2xl border-slate-200 bg-white shadow-sm hover:bg-indigo-50 dark:border-slate-800 dark:bg-slate-900"
          >
            <Search className="h-5 w-5 text-slate-500" />
          </Button>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 gap-3 rounded-2xl bg-slate-900 px-6 font-bold text-white shadow-xl hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-700">
                <Plus className="h-5 w-5" />
                Talaba qo&apos;shish
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-8 shadow-2xl border-none">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">
                  Yangi Talaba
                </DialogTitle>
              </DialogHeader>
              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Ism"
                    className="rounded-xl"
                    value={form.first_name}
                    onChange={(e) =>
                      setForm({ ...form, first_name: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Familiya"
                    className="rounded-xl"
                    value={form.last_name}
                    onChange={(e) =>
                      setForm({ ...form, last_name: e.target.value })
                    }
                  />
                </div>
                <Input
                  placeholder="Telefon (+998 ...)"
                  className="rounded-xl"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
                <Input
                  placeholder="Birinchi guruh nomi"
                  className="rounded-xl"
                  value={form.group}
                  onChange={(e) => setForm({ ...form, group: e.target.value })}
                />
                <Button
                  className="w-full h-12 rounded-xl bg-indigo-600 font-bold text-white shadow-lg"
                  onClick={() => setAddOpen(false)}
                >
                  Ro&apos;yxatdan o&apos;tkazish
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Select
            value={filter}
            onValueChange={(v: StudentStatusFilter) => setFilter(v)}
          >
            <SelectTrigger className="h-12 w-[140px] rounded-2xl border-slate-200 bg-white font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900">
              <Filter className="mr-2 h-4 w-4 text-indigo-500" />
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all">Barchasi</SelectItem>
              <SelectItem value="faol">Faol</SelectItem>
              <SelectItem value="tatilda">Ta&apos;tilda</SelectItem>
              <SelectItem value="yakunlandi">Bitirganlar</SelectItem>
              <SelectItem value="nofaol">Nofaol</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-[2.5rem] border border-slate-200 bg-white shadow-sm overflow-hidden dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-left border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Talaba
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Aloqa
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Guruhlar
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Holat
                </th>
                <th className="px-6 py-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Amallar
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-20 text-center text-slate-400 font-bold"
                  >
                    <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-2 text-indigo-500" />{" "}
                    Yuklanmoqda...
                  </td>
                </tr>
              ) : (
                filtered.map((s, idx) => {
                  const st = normalizeStatus(s.status || s.holat);
                  const gCount = s.groups_count ?? s.groupsCount ?? 0;

                  return (
                    <motion.tr
                      key={s._id || idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: idx * 0.02 }}
                      className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xs dark:bg-slate-800">
                            {s.first_name?.[0]}
                            {s.last_name?.[0]}
                          </div>
                          <span className="text-sm font-black text-slate-900 dark:text-slate-100">
                            {s.first_name} {s.last_name}
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-400">
                          <Phone className="h-3.5 w-3.5 text-indigo-500" />
                          {s.phone || s.phone_number || "-"}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              "flex h-7 w-7 items-center justify-center rounded-lg text-[10px] font-black",
                              gCount > 0
                                ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20"
                                : "bg-slate-100 text-slate-400 dark:bg-slate-800",
                            )}
                          >
                            {gCount}
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            Guruh
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-black ring-1",
                            st.class,
                          )}
                        >
                          <span
                            className={cn("h-1 w-1 rounded-full", st.dot)}
                          />
                          {st.label}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-xl"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-52 rounded-2xl p-2 border-slate-100 shadow-xl"
                          >
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-xs cursor-pointer">
                              <ExternalLink className="h-4 w-4 text-indigo-500" />{" "}
                              Profilni ko&apos;rish
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-xs cursor-pointer">
                              <Calendar className="h-4 w-4 text-amber-500" />{" "}
                              Ta&apos;tilga chiqarish
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-xs cursor-pointer">
                              <Users className="h-4 w-4 text-emerald-500" />{" "}
                              Guruhga qo&apos;shish
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-xs cursor-pointer text-rose-500">
                              <Trash2 className="h-4 w-4" /> O&apos;chirish
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </motion.tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </motion.div>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="top-[15%] max-w-2xl rounded-[2.5rem] border-none p-0 overflow-hidden shadow-2xl">
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
            <Search className="h-6 w-6 text-indigo-500" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Ism yoki telefon raqami bo'yicha qidiruv..."
              className="w-full bg-transparent text-xl font-black outline-none placeholder:text-slate-400 dark:text-white"
            />
          </div>
          <div className="p-4 bg-white dark:bg-slate-900">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-2">
              Topildi: {filtered.length} ta natija
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <div className="flex justify-start">
        <Button
          variant="outline"
          onClick={loadStudents}
          className="rounded-xl border-slate-200 font-bold text-slate-500 hover:bg-slate-50"
        >
          <RefreshCw className="mr-2 h-4 w-4" /> Ma&apos;lumotlarni yangilash
        </Button>
      </div>
    </div>
  );
}
