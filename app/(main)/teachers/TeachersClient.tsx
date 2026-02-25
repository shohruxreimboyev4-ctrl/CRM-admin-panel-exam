"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  MoreHorizontal,
  GraduationCap,
  Mail,
  Phone,
  RefreshCw,
  Trash2,
  Info,
  Filter,
  UserCheck,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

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

type TeacherType = {
  _id?: string;
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  field?: string;
  subject?: string;
  soha?: string;
  phone?: string;
  status?: string;
  holat?: string;
};

type TeacherFilter = "all" | "faol" | "tatilda" | "nofaol";

type StatusUI = {
  label: "Faol" | "Ta'tilda" | "Nofaol";
  class: string;
  dot: string;
};

type TeacherWithUI = TeacherType & {
  _statusInfo: StatusUI;
  _statusKey: Exclude<TeacherFilter, "all">;
};

type TeachersResponse =
  | TeacherType[]
  | { data?: TeacherType[]; teachers?: TeacherType[]; message?: string };

function normalizeStatus(t: TeacherType): StatusUI {
  const s = (t.status || t.holat || "").toString().toLowerCase().trim();

  if (s.includes("tatil") || s.includes("ta'til") || s.includes("ta’til"))
    return {
      label: "Ta'tilda",
      class: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
      dot: "bg-amber-500",
    };

  if (
    s.includes("bo'shat") ||
    s.includes("boshat") ||
    s.includes("nofaol") ||
    s.includes("inactive")
  )
    return {
      label: "Nofaol",
      class: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
      dot: "bg-rose-500",
    };

  return {
    label: "Faol",
    class: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
    dot: "bg-emerald-500",
  };
}

function statusKeyFromLabel(
  label: StatusUI["label"],
): Exclude<TeacherFilter, "all"> {
  if (label === "Faol") return "faol";
  if (label === "Ta'tilda") return "tatilda";
  return "nofaol";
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

function extractTeachers(payload: TeachersResponse | null): TeacherType[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.teachers || [];
}

export default function TeachersClient({ token }: { token: string | null }) {
  const API = (
    process.env.NEXT_PUBLIC_API_URL || "https://admin-crm.onrender.com"
  ).replace(/\/+$/, "");

  const [teachers, setTeachers] = useState<TeacherType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<TeacherFilter>("all");

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    soha: "",
    phone: "",
    password: "",
  });

  async function loadTeachers() {
    try {
      setErr(null);
      setLoading(true);
      if (!token) throw new Error("Token topilmadi.");

      const res = await fetch(`${API}/api/teacher/get-all-teachers`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await safeJson<TeachersResponse>(res);

      if (!res.ok) {
        const msg = data && !Array.isArray(data) ? data.message : undefined;
        throw new Error(msg || `Xatolik: ${res.status}`);
      }

      setTeachers(extractTeachers(data));
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTeachers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo((): TeacherWithUI[] => {
    const query = q.toLowerCase();

    return teachers
      .map((t) => {
        const ui = normalizeStatus(t);
        const key = statusKeyFromLabel(ui.label);
        return { ...t, _statusInfo: ui, _statusKey: key };
      })
      .filter((t) => {
        if (filter !== "all" && t._statusKey !== filter) return false;

        const soha = (t.soha || t.field || t.subject || "").toLowerCase();
        const haystack =
          `${t.first_name || ""} ${t.last_name || ""} ${t.email || ""} ${soha}`.toLowerCase();

        return !query || haystack.includes(query);
      });
  }, [teachers, q, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <span>Akademiya</span>
            <span className="h-1 w-1 rounded-full bg-indigo-400" />
            <span className="text-indigo-500">Ustozlar</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            O&apos;qituvchilar <span className="text-indigo-600">Hubi</span>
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
            className="h-12 w-12 rounded-2xl border-slate-200 bg-white shadow-sm hover:border-indigo-200 hover:bg-indigo-50 transition-all dark:border-slate-800 dark:bg-slate-900"
          >
            <Search className="h-5 w-5 text-slate-500" />
          </Button>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 gap-3 rounded-2xl bg-slate-900 px-6 font-bold text-white shadow-xl shadow-slate-200 hover:bg-slate-800 transition-all active:scale-95 dark:bg-indigo-600 dark:shadow-indigo-500/20 dark:hover:bg-indigo-700">
                <Plus className="h-5 w-5" />
                Ustoz qo&apos;shish
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg rounded-[2.5rem] border-none p-8 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black tracking-tight">
                  Yangi Ustoz
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4 grid gap-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Ism"
                    value={form.first_name}
                    onChange={(e) =>
                      setForm({ ...form, first_name: e.target.value })
                    }
                    className="rounded-xl border-slate-200 focus:ring-indigo-500"
                  />
                  <Input
                    placeholder="Familiya"
                    value={form.last_name}
                    onChange={(e) =>
                      setForm({ ...form, last_name: e.target.value })
                    }
                    className="rounded-xl border-slate-200"
                  />
                </div>
                <Input
                  placeholder="Email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border-slate-200"
                />
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Sohasi (Frontend...)"
                    value={form.soha}
                    onChange={(e) => setForm({ ...form, soha: e.target.value })}
                    className="rounded-xl border-slate-200"
                  />
                  <Input
                    placeholder="Telefon"
                    value={form.phone}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                    className="rounded-xl border-slate-200"
                  />
                </div>
                <Input
                  placeholder="Parol"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="rounded-xl border-slate-200"
                />
                <Button
                  className="mt-2 h-12 rounded-xl bg-indigo-600 font-bold text-white hover:bg-indigo-700 shadow-lg shadow-indigo-500/25"
                  onClick={() => {
                    // hozircha backend yo'q — UI yopib qo'yamiz
                    toast.info("Hozircha faqat UI. Backend ulansa qo'shamiz.");
                    setAddOpen(false);
                    setForm({
                      first_name: "",
                      last_name: "",
                      email: "",
                      soha: "",
                      phone: "",
                      password: "",
                    });
                  }}
                >
                  Muvaffaqiyatli saqlash
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Select
            value={filter}
            onValueChange={(v: TeacherFilter) => setFilter(v)}
          >
            <SelectTrigger className="h-12 w-[130px] rounded-2xl border-slate-200 bg-white font-bold text-slate-700 dark:border-slate-800 dark:bg-slate-900">
              <Filter className="mr-2 h-4 w-4 text-indigo-500" />
              <SelectValue placeholder="Saralash" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl">
              <SelectItem value="all">Barchasi</SelectItem>
              <SelectItem value="faol">Faol</SelectItem>
              <SelectItem value="tatilda">Ta&apos;tilda</SelectItem>
              <SelectItem value="nofaol">Nofaol</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-left border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  O&apos;qituvchi
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Mutaxassislik
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Kontakt
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Holat
                </th>
                <th className="px-6 py-5 text-right text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Boshqaruv
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              <AnimatePresence>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-3">
                        <RefreshCw className="h-8 w-8 animate-spin text-indigo-500" />
                        <span className="text-sm font-bold text-slate-400">
                          Ma&apos;lumotlar yuklanmoqda...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="py-24 text-center text-slate-400 font-bold italic text-sm"
                    >
                      Ustozlar topilmadi.
                    </td>
                  </tr>
                ) : (
                  filtered.map((t, idx) => {
                    const st = t._statusInfo;
                    const soha =
                      t.soha || t.field || t.subject || "Kurs ustozi";

                    return (
                      <motion.tr
                        key={t._id || t.email || idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-all cursor-default"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white font-black text-sm dark:bg-indigo-500/20 dark:text-indigo-400 border border-slate-800 dark:border-indigo-500/30">
                              {t.first_name?.[0]}
                              {t.last_name?.[0]}
                            </div>
                            <div>
                              <p className="text-sm font-black text-slate-900 dark:text-slate-100">
                                {t.first_name} {t.last_name}
                              </p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <UserCheck className="h-3 w-3 text-emerald-500" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                                  Verified Mentor
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div className="p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-500/10">
                              <GraduationCap className="h-4 w-4 text-indigo-600" />
                            </div>
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-300 capitalize">
                              {soha}
                            </span>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                              <Mail className="h-3 w-3 opacity-60" />{" "}
                              {t.email || "-"}
                            </div>
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-400">
                              <Phone className="h-3 w-3 text-indigo-500" />{" "}
                              {t.phone || "Nomalum"}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[10px] font-black ring-1 transition-all",
                              st.class,
                            )}
                          >
                            <span
                              className={cn(
                                "h-1.5 w-1.5 rounded-full animate-pulse",
                                st.dot,
                              )}
                            />
                            {st.label.toUpperCase()}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 rounded-xl hover:bg-white dark:hover:bg-slate-800 border border-transparent hover:border-slate-200 shadow-sm"
                              >
                                <MoreHorizontal className="h-5 w-5 text-slate-400 group-hover:text-slate-900 transition-colors" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                              align="end"
                              className="w-52 rounded-2xl p-2 shadow-2xl border-slate-100 dark:border-slate-800"
                            >
                              <DropdownMenuItem
                                className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-sm cursor-pointer"
                                onClick={() => toast.info("Tez orada...")}
                              >
                                <Info className="h-4 w-4 text-indigo-500" />{" "}
                                Batafsil ma&apos;lumot
                              </DropdownMenuItem>

                              <DropdownMenuItem
                                className="flex items-center gap-2 rounded-xl px-3 py-2.5 font-bold text-sm cursor-pointer text-rose-500 focus:bg-rose-50 dark:focus:bg-rose-500/10"
                                onClick={() =>
                                  toast.error(
                                    "O'chirish uchun huquq yetarli emas",
                                  )
                                }
                              >
                                <Trash2 className="h-4 w-4" /> O&apos;chirish
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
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
              placeholder="Ustoz ismi, pochtasi yoki sohasi bo'yicha qidiring..."
              className="w-full bg-transparent text-xl font-bold outline-none placeholder:text-slate-400 text-slate-900 dark:text-white"
            />
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 flex items-center justify-between">
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
              Topilgan natijalar: {filtered.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setQ("");
                setSearchOpen(false);
              }}
              className="text-[10px] font-black uppercase"
            >
              Yopish
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
