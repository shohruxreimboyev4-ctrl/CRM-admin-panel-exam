"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  MoreHorizontal,
  ShieldCheck,
  Mail,
  RefreshCw,
  Filter,
  UserPlus,
} from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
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

type AdminType = {
  _id?: string;
  id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  role?: string;
  status?: string;
  holat?: string;
};

type AdminStatus = "faol" | "tatilda" | "ishdan";

type AdminWithStatus = AdminType & { _status: AdminStatus };

// ✅ backend turli format qaytarishi mumkin — hammasini qoplaymiz
type AdminListResponse =
  | AdminType[]
  | {
      message?: string;
      data?: AdminType[];
      admins?: AdminType[];
    };

function normalizeStatus(a: AdminType): AdminStatus {
  const raw = (a.status || a.holat || "").toString().toLowerCase().trim();
  if (!raw) return "faol";
  if (raw.includes("tatil") || raw.includes("ta'til") || raw.includes("ta’til"))
    return "tatilda";
  if (
    raw.includes("bo'shat") ||
    raw.includes("boshat") ||
    raw.includes("ishdan") ||
    raw.includes("nofaol") ||
    raw.includes("inactive")
  )
    return "ishdan";
  return "faol";
}

function statusConfig(status: AdminStatus) {
  switch (status) {
    case "faol":
      return {
        label: "Faol",
        class: "bg-emerald-500/10 text-emerald-600 ring-emerald-500/20",
        dot: "bg-emerald-500",
      };
    case "tatilda":
      return {
        label: "Ta'tilda",
        class: "bg-amber-500/10 text-amber-600 ring-amber-500/20",
        dot: "bg-amber-500",
      };
    case "ishdan":
      return {
        label: "Nofaol",
        class: "bg-rose-500/10 text-rose-600 ring-rose-500/20",
        dot: "bg-rose-500",
      };
    default:
      return {
        label: status,
        class: "bg-slate-100 text-slate-600 ring-slate-200",
        dot: "bg-slate-400",
      };
  }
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

function getErrorMessage(e: unknown) {
  if (e instanceof Error) return e.message;
  if (typeof e === "string") return e;
  return "Xatolik yuz berdi";
}

// ✅ response dan admin listni ajratib olish (har xil formatni ko‘taradi)
function extractAdmins(payload: AdminListResponse | null): AdminType[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.admins || [];
}

export default function AdminsClientContent({
  token,
}: {
  token: string | null;
}) {
  const API_BASE = (
    process.env.NEXT_PUBLIC_API_URL || "https://admin-crm.onrender.com"
  ).replace(/\/+$/, "");

  const [admins, setAdmins] = useState<AdminType[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<"all" | AdminStatus>("all");
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    role: "Admin",
    password: "",
  });

  async function loadAdmins() {
    try {
      setErr(null);
      setLoading(true);
      if (!token) throw new Error("Token topilmadi.");

      const res = await fetch(`${API_BASE}/api/staff/all-admins`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await safeJson<AdminListResponse>(res);

      if (!res.ok) {
        const msg = data && !Array.isArray(data) ? data.message : undefined;
        throw new Error(msg || "Xatolik yuz berdi");
      }

      setAdmins(extractAdmins(data));
    } catch (e: unknown) {
      setErr(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdmins();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const filtered = useMemo((): AdminWithStatus[] => {
    return admins
      .map((a) => ({ ...a, _status: normalizeStatus(a) }))
      .filter((a) => {
        if (filter !== "all" && a._status !== filter) return false;
        const query = q.toLowerCase();
        return (
          !query ||
          `${a.first_name} ${a.last_name} ${a.email}`
            .toLowerCase()
            .includes(query)
        );
      });
  }, [admins, q, filter]);

  async function onCreateAdmin() {
    if (!form.first_name || !form.email || form.password.length < 4)
      return toast.error("Ma'lumotlarni to'liq to'ldiring");

    setCreating(true);
    try {
      const res = await fetch(`${API_BASE}/api/staff/create-admin`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Xatolik");

      toast.success("Yangi admin muvaffaqiyatli qo'shildi");
      setAddOpen(false);
      setForm({
        first_name: "",
        last_name: "",
        email: "",
        role: "Admin",
        password: "",
      });
      loadAdmins();
    } catch (e: unknown) {
      toast.error(getErrorMessage(e));
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400">
            <span>Asosiy</span>
            <span className="h-1 w-1 rounded-full bg-slate-300" />
            <span className="text-indigo-500">Adminlar</span>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Xodimlar tarkibi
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
            className="h-11 w-11 rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900"
          >
            <Search className="h-5 w-5 text-slate-500" />
          </Button>

          <Dialog open={addOpen} onOpenChange={setAddOpen}>
            <DialogTrigger asChild>
              <Button className="h-11 gap-2 rounded-2xl bg-indigo-600 px-6 font-bold text-white shadow-lg shadow-indigo-500/25 hover:bg-indigo-700 transition-all active:scale-95">
                <UserPlus className="h-5 w-5" />
                Qo&apos;shish
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md rounded-[2rem] border-none p-8 shadow-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black">
                  Yangi admin
                </DialogTitle>
                <DialogDescription>
                  Tizimga kirish uchun login yaratish.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    placeholder="Ism"
                    value={form.first_name}
                    onChange={(e) =>
                      setForm({ ...form, first_name: e.target.value })
                    }
                    className="rounded-xl border-slate-200"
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
                  placeholder="Email manzili"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="rounded-xl border-slate-200"
                />
                <Select
                  value={form.role}
                  onValueChange={(v) => setForm({ ...form, role: v })}
                >
                  <SelectTrigger className="rounded-xl border-slate-200">
                    <SelectValue placeholder="Rolini tanlang" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Admin">Admin</SelectItem>
                    <SelectItem value="Manager">Manager</SelectItem>
                    <SelectItem value="Teacher">Teacher</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Parol (min 4 ta)"
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  className="rounded-xl border-slate-200"
                />
                <Button
                  onClick={onCreateAdmin}
                  disabled={creating}
                  className="w-full rounded-xl bg-indigo-600 py-6 font-bold text-white shadow-lg shadow-indigo-500/20"
                >
                  {creating ? "Saqlanmoqda..." : "Tasdiqlash"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Select
            value={filter}
            onValueChange={(v: "all" | AdminStatus) => setFilter(v)}
          >
            <SelectTrigger className="h-11 w-[130px] rounded-2xl border-slate-200 bg-white font-semibold dark:border-slate-800 dark:bg-slate-900">
              <Filter className="mr-2 h-4 w-4 opacity-50" />
              <SelectValue placeholder="Filtr" />
            </SelectTrigger>
            <SelectContent className="rounded-2xl border-slate-200">
              <SelectItem value="all">Barchasi</SelectItem>
              <SelectItem value="faol">Faol</SelectItem>
              <SelectItem value="tatilda">Ta&apos;tilda</SelectItem>
              <SelectItem value="ishdan">Nofaol</SelectItem>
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
              <tr className="bg-slate-50/50 text-left dark:bg-slate-800/50">
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Xodim
                </th>
                <th className="px-6 py-5 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                  Email & Rol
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
              <AnimatePresence>
                {loading ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-20 text-center text-slate-400 font-medium"
                    >
                      Yuklanmoqda...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="py-20 text-center text-slate-400 font-medium"
                    >
                      Ma&apos;lumot topilmadi
                    </td>
                  </tr>
                ) : (
                  filtered.map((a, idx) => {
                    const st = statusConfig(a._status);
                    return (
                      <motion.tr
                        key={a._id || a.email}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: idx * 0.05 }}
                        className="group hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 font-black dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 shadow-inner">
                              {a.first_name?.[0]}
                              {a.last_name?.[0]}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                                {a.first_name} {a.last_name}
                              </p>
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-0.5">
                                ID: {String(a._id || a.id).slice(-6)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                              <Mail className="h-3.5 w-3.5 opacity-40" />
                              {a.email}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] font-bold text-indigo-500 uppercase tracking-tight">
                              <ShieldCheck className="h-3 w-3" />
                              {a.role || "Admin"}
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={cn(
                              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-[11px] font-black ring-1 transition-all",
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
                                className="h-9 w-9 rounded-xl border border-transparent hover:border-slate-200 hover:bg-white dark:hover:bg-slate-800"
                              >
                                <MoreHorizontal className="h-5 w-5 text-slate-400" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-48 rounded-2xl p-2 shadow-2xl"
                            >
                              <DropdownMenuItem
                                className="rounded-xl font-medium px-3 py-2 cursor-pointer"
                                onClick={() => toast.info("Tez orada...")}
                              >
                                Tahrirlash
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="rounded-xl font-medium px-3 py-2 cursor-pointer text-rose-500 focus:bg-rose-50"
                                onClick={() =>
                                  toast.error("O'chirish imkoniyati yopiq")
                                }
                              >
                                O&apos;chirish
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

      <div className="flex justify-center py-4">
        <Button
          variant="ghost"
          onClick={loadAdmins}
          className="gap-2 rounded-2xl text-slate-400 font-bold hover:text-indigo-600 transition-all active:rotate-180"
        >
          <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
          Ro&apos;yxatni yangilash
        </Button>
      </div>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="top-[20%] max-w-xl rounded-[2rem] border-none p-6 shadow-2xl">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
            <Search className="h-6 w-6 text-indigo-500" />
            <input
              autoFocus
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Admin ismi yoki emailini yozing..."
              className="w-full bg-transparent text-lg font-medium outline-none placeholder:text-slate-300"
            />
          </div>
          <div className="mt-4 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            <span>Natijalar: {filtered.length} ta</span>
            <span>ESC yopish</span>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
