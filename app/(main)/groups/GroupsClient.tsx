"use client";

import React, { useEffect, useState } from "react";
import {
  Plus,
  Search,
  MoreHorizontal,
  Users,
  UserCircle,
  Calendar,
  Clock,
  RefreshCw,
  LayoutGrid,
  ChevronRight,
  CheckCircle2,
  Timer,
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
import { cn } from "@/lib/utils";

type TeacherInfo = {
  first_name?: string;
  last_name?: string;
  name?: string;
};

type GroupType = {
  _id?: string;
  id?: string;
  name?: string;
  group_name?: string;
  title?: string;
  teacher?: TeacherInfo;
  ustoz?: string;
  students_count?: number;
  studentsCount?: number;
  count?: number;
  start_time?: string;
  startDate?: string;
  createdAt?: string;
  end_time?: string;
  endDate?: string;
  finishedAt?: string;
};

type GroupsResponse =
  | GroupType[]
  | {
      data?: GroupType[];
      groups?: GroupType[];
      message?: string;
    };

const getGroupName = (g: GroupType) =>
  g.group_name || g.name || g.title || "Nomsiz Guruh";

const getTeacherName = (g: GroupType) => {
  if (g.teacher) {
    const t = g.teacher;
    return (
      `${t.first_name || ""} ${t.last_name || ""}`.trim() ||
      t.name ||
      "Tayinlanmagan"
    );
  }
  return g.ustoz || "Tayinlanmagan";
};

const getCount = (g: GroupType) =>
  g.students_count ?? g.studentsCount ?? g.count ?? 0;

function formatDT(v?: string) {
  if (!v) return null;
  const d = new Date(v);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("uz-UZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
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

function extractGroups(payload: GroupsResponse | null): GroupType[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.groups || [];
}

export default function GroupsClient({ token }: { token: string | null }) {
  const API_BASE = "https://admin-crm.onrender.com";
  const [groups, setGroups] = useState<GroupType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    group_name: "",
    teacher: "",
    start_time: "",
  });

  async function loadGroups() {
    if (!token) return;
    try {
      setErr(null);
      setLoading(true);

      const res = await fetch(
        `${API_BASE}/api/group/get-all-group${q ? `?search=${q}` : ""}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await safeJson<GroupsResponse>(res);

      if (!res.ok) {
        const msg = data && !Array.isArray(data) ? data.message : undefined;
        throw new Error(msg || "Guruhlarni yuklashda xatolik.");
      }

      setGroups(extractGroups(data));
    } catch (e: unknown) {
      setErr(getErrorMessage(e) || "Guruhlarni yuklashda xatolik.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadGroups();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <span>Akademiya</span>
            <span className="h-1 w-1 rounded-full bg-indigo-400" />
            <span className="text-indigo-500">Guruhlar</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            O&apos;quv <span className="text-indigo-600">Guruhlari</span>
          </h1>

          {err ? (
            <p className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">
              {err}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative hidden sm:block">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Guruh qidirish..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && loadGroups()}
              className="h-11 w-64 rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-800 dark:bg-slate-900"
            />
          </div>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 gap-2 rounded-xl bg-slate-900 px-5 font-bold text-white shadow-lg transition-transform active:scale-95 dark:bg-indigo-600">
                <Plus className="h-4 w-4" />
                Yangi Guruh
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2rem] border-none p-8 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">
                  Guruh yaratish
                </DialogTitle>
              </DialogHeader>
              <div className="mt-6 space-y-4">
                <Input
                  placeholder="Guruh nomi"
                  className="rounded-xl h-12"
                  value={form.group_name}
                  onChange={(e) =>
                    setForm({ ...form, group_name: e.target.value })
                  }
                />
                <Input
                  placeholder="O'qituvchi F.I.Sh"
                  className="rounded-xl h-12"
                  value={form.teacher}
                  onChange={(e) =>
                    setForm({ ...form, teacher: e.target.value })
                  }
                />
                <Input
                  type="date"
                  className="rounded-xl h-12"
                  value={form.start_time}
                  onChange={(e) =>
                    setForm({ ...form, start_time: e.target.value })
                  }
                />
                <Button
                  className="w-full h-12 rounded-xl bg-indigo-600 font-bold text-white shadow-md hover:bg-indigo-700"
                  onClick={() => setAddOpen(false)}
                >
                  Guruhni tasdiqlash
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="w-full overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50 dark:border-slate-800 dark:bg-slate-800/30">
                <th className="px-6 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Guruh va Ustoz
                </th>
                <th className="px-6 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                  O&apos;quvchilar
                </th>
                <th className="px-6 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Muddat
                </th>
                <th className="px-6 py-5 text-left text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Holat
                </th>
                <th className="px-6 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">
                  Boshqaruv
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={5} className="py-20 text-center">
                    <RefreshCw className="mx-auto h-8 w-8 animate-spin text-indigo-500" />
                    <p className="mt-2 text-sm font-bold text-slate-400 uppercase tracking-tighter">
                      Yuklanmoqda...
                    </p>
                  </td>
                </tr>
              ) : groups.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-20 text-center text-slate-400 font-medium"
                  >
                    Guruhlar topilmadi
                  </td>
                </tr>
              ) : (
                groups.map((g, idx) => {
                  const start = g.start_time || g.startDate || g.createdAt;
                  const end = g.end_time || g.endDate || g.finishedAt;
                  const isFinished = !!end;

                  return (
                    <motion.tr
                      key={g._id || idx}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group transition-colors hover:bg-slate-50/50 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400">
                            <LayoutGrid className="h-6 w-6" />
                          </div>
                          <div>
                            <div className="text-sm font-black text-slate-900 dark:text-white">
                              {getGroupName(g)}
                            </div>
                            <div className="flex items-center gap-1 text-[11px] font-bold text-slate-400">
                              <UserCircle className="h-3 w-3" />{" "}
                              {getTeacherName(g)}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <div className="flex -space-x-2">
                            {[1, 2, 3].map((i) => (
                              <div
                                key={i}
                                className="h-6 w-6 rounded-full border-2 border-white bg-slate-200 dark:border-slate-900"
                              />
                            ))}
                          </div>
                          <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                            +{getCount(g)}{" "}
                            <span className="text-[10px] font-bold text-slate-400 uppercase ml-1">
                              faol
                            </span>
                          </span>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 text-[11px] font-bold text-slate-600 dark:text-slate-400">
                            <Calendar className="h-3.5 w-3.5 text-indigo-500" />
                            {formatDT(start) || "---"}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-400">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDT(end) || "Davom etmoqda"}
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        {isFinished ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-[10px] font-black text-slate-500 ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                            <CheckCircle2 className="h-3 w-3" /> YAKUNLANGAN
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[10px] font-black text-emerald-600 ring-1 ring-emerald-200 dark:bg-emerald-500/10 dark:ring-emerald-500/20">
                            <Timer className="h-3 w-3 animate-pulse" />{" "}
                            JARAYONDA
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <MoreHorizontal className="h-4 w-4 text-slate-500" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-52 rounded-2xl p-2 shadow-xl"
                          >
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer">
                              <ChevronRight className="h-4 w-4 text-indigo-500" />{" "}
                              Guruhga o&apos;tish
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer">
                              <Users className="h-4 w-4 text-emerald-500" />{" "}
                              Talabalar ro&apos;yxati
                            </DropdownMenuItem>
                            <DropdownMenuItem className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold cursor-pointer text-rose-500">
                              <CheckCircle2 className="h-4 w-4" /> Guruhni
                              tugatish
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

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
          Jami guruhlar: {groups.length}
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={loadGroups}
          className="rounded-xl border-slate-200 font-bold text-slate-500 transition-all hover:bg-indigo-50 hover:text-indigo-600"
        >
          <RefreshCw className="mr-2 h-3 w-3" /> Yangilash
        </Button>
      </div>
    </div>
  );
}
