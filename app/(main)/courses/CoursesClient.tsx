"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Snowflake,
  Clock,
  Users,
  Layers,
  Sparkles,
  ChevronRight,
  Flame,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

type CourseNameValue =
  | string
  | {
      name?: string;
      title?: string;
      value?: string;
    }
  | null
  | undefined;

type Course = {
  _id: string;
  name?: CourseNameValue;
  description?: string;
  duration?: string;
  price?: number;
  students_count?: number;
  is_freeze?: boolean;
  studentCount?: number;
  studentsCount?: number;
};

type CoursesResponse =
  | Course[]
  | {
      data?: Course[];
      courses?: Course[];
      message?: string;
    };

const getCourseName = (v: CourseNameValue): string => {
  if (!v) return "Nomsiz kurs";
  if (typeof v === "string") return v;
  return v.name || v.title || v.value || "Nomsiz kurs";
};

const getCount = (c: Course) =>
  c.students_count ?? c.studentCount ?? c.studentsCount ?? 0;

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

function extractCourses(payload: CoursesResponse | null): Course[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.courses || [];
}

export default function CoursesClient({ token }: { token: string | null }) {
  const API_BASE = "https://admin-crm.onrender.com";
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [nameOpen, setNameOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [editOpen, setEditOpen] = useState<Course | null>(null);

  const [newCourseName, setNewCourseName] = useState("");
  const [newCategoryId, setNewCategoryId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    description: "",
    duration: "1 yil",
    price: 0,
  });

  const authHeaders = (extra?: HeadersInit): HeadersInit => ({
    Authorization: `Bearer ${token}`,
    ...(extra || {}),
  });

  async function loadCourses() {
    if (!token) return;
    try {
      setErr(null);
      setLoading(true);

      const params = new URLSearchParams();
      if (search.trim()) params.set("search", search.trim());

      const [r1, r2] = await Promise.all([
        fetch(`${API_BASE}/api/course/get-courses?is_freeze=false&${params}`, {
          headers: authHeaders(),
        }),
        fetch(`${API_BASE}/api/course/get-courses?is_freeze=true&${params}`, {
          headers: authHeaders(),
        }),
      ]);

      const d1 = await safeJson<CoursesResponse>(r1);
      const d2 = await safeJson<CoursesResponse>(r2);

      const list1 = extractCourses(d1);
      const list2 = extractCourses(d2);

      const map = new Map<string, Course>();
      [...list1, ...list2].forEach((c) => c?._id && map.set(c._id, c));
      setCourses(Array.from(map.values()));
    } catch (e: unknown) {
      setErr(getErrorMessage(e) || "Kurslarni yuklashda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // (ixtiyoriy) search o'zgarsa ham yangilansin desang:
  // useEffect(() => { loadCourses(); }, [token, search]);

  const handleDelete = async (c: Course) => {
    if (!confirm("Ushbu kursni butunlay o'chirib tashlamoqchimisiz?")) return;
    await fetch(`${API_BASE}/api/course/delete-course`, {
      method: "DELETE",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ course_id: c._id }),
    });
    loadCourses();
  };

  const handleToggleFreeze = async (c: Course) => {
    const ep = c.is_freeze ? "unfreeze-course" : "freeze-course";
    await fetch(`${API_BASE}/api/course/${ep}`, {
      method: "PUT",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ course_id: c._id }),
    });
    loadCourses();
  };

  return (
    <div className="space-y-8 p-1">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.3em] text-indigo-500">
            <Layers className="h-3 w-3" />
            <span>Katalog</span>
          </div>
          <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-900 dark:text-white">
            Akademiya <span className="text-indigo-600">Kurslari</span>
          </h1>

          {err ? (
            <p className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">
              {err}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Kurs qidirish..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-2xl border-none bg-white px-10 text-sm shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-indigo-500 md:w-64 dark:bg-slate-900 dark:ring-slate-800"
            />
          </div>

          <Dialog open={nameOpen} onOpenChange={setNameOpen}>
            <DialogTrigger asChild>
              <Button className="h-12 gap-2 rounded-2xl bg-indigo-600 px-6 font-bold text-white shadow-lg shadow-indigo-200 transition-all hover:bg-indigo-700 active:scale-95 dark:shadow-none">
                <Plus className="h-5 w-5" />
                Yangi Kurs
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2.5rem] p-8">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">
                  Kurs nomini kiriting
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                <Input
                  value={newCourseName}
                  onChange={(e) => setNewCourseName(e.target.value)}
                  placeholder="Masalan: Python Pro"
                  className="h-14 rounded-2xl bg-slate-50 border-none ring-1 ring-slate-200"
                />
                <Button
                  className="w-full h-14 rounded-2xl bg-slate-900 font-bold text-white"
                  onClick={() => {
                    setNameOpen(false);
                    setDetailsOpen(true);
                    setForm({ ...form, name: newCourseName });
                  }}
                >
                  Davom etish <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          {
            label: "Jami Kurslar",
            val: courses.length,
            icon: Layers,
            color: "text-blue-500",
          },
          {
            label: "Muzlatilgan",
            val: courses.filter((c) => c.is_freeze).length,
            icon: Snowflake,
            color: "text-cyan-400",
          },
          {
            label: "Faol Kurslar",
            val: courses.filter((c) => !c.is_freeze).length,
            icon: Flame,
            color: "text-orange-500",
          },
          {
            label: "Jami Talabalar",
            val: courses.reduce((acc, c) => acc + getCount(c), 0),
            icon: Users,
            color: "text-emerald-500",
          },
        ].map((s, i) => (
          <div
            key={i}
            className="rounded-3xl border border-slate-100 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
          >
            <s.icon className={cn("h-5 w-5 mb-2", s.color)} />
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {s.val}
            </div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              {s.label}
            </div>
          </div>
        ))}
      </div>

      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {courses.map((c) => (
              <motion.div
                layout
                key={c._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className={cn(
                  "group relative overflow-hidden rounded-[2.5rem] border p-8 transition-all duration-300",
                  c.is_freeze
                    ? "border-cyan-100 bg-cyan-50/30 dark:border-cyan-900 dark:bg-cyan-950/20"
                    : "border-slate-100 bg-white shadow-sm hover:shadow-xl hover:shadow-indigo-500/5 dark:border-slate-800 dark:bg-slate-900",
                )}
              >
                {c.is_freeze && (
                  <div className="absolute right-6 top-6 animate-pulse text-cyan-500">
                    <Snowflake className="h-6 w-6" />
                  </div>
                )}

                <div className="mb-6 flex items-start justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10">
                    <Sparkles className="h-7 w-7" />
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-black text-slate-900 dark:text-white">
                      {(c.price ?? 0).toLocaleString()}
                    </div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                      UZS / Kurs
                    </div>
                  </div>
                </div>

                <h3 className="text-xl font-black tracking-tight text-slate-900 dark:text-white line-clamp-1">
                  {getCourseName(c.name)}
                </h3>
                <p className="mt-2 text-xs font-medium leading-relaxed text-slate-400 line-clamp-2">
                  {c.description ||
                    "Ushbu kurs haqida batafsil ma'lumot kiritilmagan."}
                </p>

                <div className="mt-8 flex items-center justify-between border-t border-slate-50 pt-6 dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-indigo-500" />
                      {c.duration}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400">
                      <Users className="h-3.5 w-3.5 text-emerald-500" />
                      {getCount(c)}
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2 opacity-0 transition-opacity group-hover:opacity-100">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="flex-1 rounded-xl font-bold"
                    onClick={() => {
                      setEditOpen(c);
                      setForm({
                        name: getCourseName(c.name),
                        description: c.description || "",
                        duration: c.duration || "1 yil",
                        price: c.price ?? 0,
                      });
                    }}
                  >
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className={cn(
                      "h-9 w-9 rounded-xl p-0",
                      c.is_freeze ? "text-orange-500" : "text-cyan-500",
                    )}
                    onClick={() => handleToggleFreeze(c)}
                  >
                    {c.is_freeze ? (
                      <Flame className="h-4 w-4" />
                    ) : (
                      <Snowflake className="h-4 w-4" />
                    )}
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-9 w-9 rounded-xl p-0 text-rose-500 hover:bg-rose-50"
                    onClick={() => handleDelete(c)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
