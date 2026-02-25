"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Plus,
  Search,
  Wallet,
  Calendar,
  ArrowUpRight,
  Ghost,
} from "lucide-react";
import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

// --- Types & Helpers ---
type Student = {
  _id?: string;
  id?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
};

type GroupInfo =
  | string
  | {
      _id?: string;
      id?: string;
      name?: string;
      title?: string;
    };

type DebtorRow = {
  _id?: string;
  id?: string;
  student?: Student | null;
  group?: GroupInfo | null;
  amount?: number;
  month?: string;
  method?: string;
  date?: string;
  first_name?: string;
  last_name?: string;
  group_name?: string;
  debt?: number;
};

type DebtorsResponse =
  | DebtorRow[]
  | {
      data?: DebtorRow[];
      debtors?: DebtorRow[];
      message?: string;
    };

type StudentsSearchResponse =
  | Student[]
  | {
      data?: Student[];
      message?: string;
    };

const getId = (x: { _id?: string; id?: string } | null | undefined) =>
  x?._id || x?.id || "";

const getStudentName = (x: DebtorRow | Student | null | undefined) => {
  const s =
    (x as DebtorRow | null | undefined)?.student ??
    (x as Student | null | undefined);

  return (
    `${s?.first_name || ""} ${s?.last_name || ""}`.trim() || "Noma'lum talaba"
  );
};

const getGroupName = (x: DebtorRow | null | undefined) => {
  if (!x) return "-";
  if (typeof x.group === "string" && x.group.trim()) return x.group;
  const g = x.group as Exclude<GroupInfo, string> | null | undefined;
  return g?.name || g?.title || x.group_name || "-";
};

const toMonthValue = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;

const toDateValue = (d = new Date()) => d.toISOString().split("T")[0];

async function safeJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

function extractDebtors(payload: DebtorsResponse | null): DebtorRow[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || payload.debtors || [];
}

function extractStudents(payload: StudentsSearchResponse | null): Student[] {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  return payload.data || [];
}

export default function PaymentClient({ token }: { token: string | null }) {
  const API_BASE = "https://admin-crm.onrender.com";
  const requestIdRef = useRef(0);

  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<DebtorRow[]>([]);
  const [err, setErr] = useState<string | null>(null);
  const [filterMonth, setFilterMonth] = useState<string>(toMonthValue());
  const [open, setOpen] = useState(false);

  // Create Form State
  const [payMonth, setPayMonth] = useState<string>(toMonthValue());
  const [q, setQ] = useState("");
  const [searching, setSearching] = useState(false);
  const [students, setStudents] = useState<Student[]>([]);
  const [picked, setPicked] = useState<Student | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [method, setMethod] = useState<string>("Naqd");
  const [date, setDate] = useState<string>(toDateValue());
  const [groupName, setGroupName] = useState<string>("");

  async function loadDebtors() {
    if (!token) return;
    const reqId = ++requestIdRef.current;
    setLoading(true);
    setErr(null);

    try {
      const res = await fetch(
        `${API_BASE}/api/payment/get-debtors-student?month=${filterMonth}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      const data = await safeJson<DebtorsResponse>(res);

      if (!res.ok) {
        const msg = data && !Array.isArray(data) ? data.message : undefined;
        throw new Error(msg || "Ma'lumotlarni yuklashda xatolik.");
      }

      const list = extractDebtors(data);
      if (requestIdRef.current === reqId) setRows(list);
    } catch {
      if (requestIdRef.current === reqId)
        setErr("Ma'lumotlarni yuklashda xatolik.");
    } finally {
      if (requestIdRef.current === reqId) setLoading(false);
    }
  }

  useEffect(() => {
    loadDebtors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, filterMonth]);

  // Debounced Search for Students
  useEffect(() => {
    if (!q.trim() || picked || !token) return;

    const t = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `${API_BASE}/api/payment/search-student?name=${q}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );

        const data = await safeJson<StudentsSearchResponse>(res);
        setStudents(extractStudents(data));
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(t);
  }, [q, token, picked]);

  const resetModal = () => {
    setQ("");
    setStudents([]);
    setPicked(null);
    setAmount(0);
    setMethod("Naqd");
    setDate(toDateValue());
    setGroupName("");
    setPayMonth(toMonthValue());
  };

  async function submitPayment() {
    const studentId = getId(picked);
    if (!studentId || !amount || !groupName)
      return toast.error("Barcha maydonlarni to'ldiring");

    const tid = toast.loading("Saqlanmoqda...");
    try {
      const res = await fetch(`${API_BASE}/api/payment/payment-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          student_id: studentId,
          group: groupName,
          amount,
          month: payMonth,
          method,
          date,
        }),
      });
      if (!res.ok) throw new Error();
      toast.success("To'lov muvaffaqiyatli saqlandi", { id: tid });
      setOpen(false);
      loadDebtors();
    } catch {
      toast.error("Xatolik yuz berdi", { id: tid });
    }
  }

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Moliyaviy <span className="text-emerald-600">Nazorat</span>
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Talabalar to'lovlari va qarzdorlik hisobi
          </p>
          {err ? (
            <p className="mt-2 text-sm font-medium text-rose-600 dark:text-rose-400">
              {err}
            </p>
          ) : null}
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="month"
              value={filterMonth}
              onChange={(e) => setFilterMonth(e.target.value)}
              className="h-11 rounded-xl border-none bg-white pl-10 pr-4 text-sm font-bold shadow-sm ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900 dark:ring-slate-800"
            />
          </div>

          <Button
            onClick={() => setOpen(true)}
            className="h-11 gap-2 rounded-xl bg-slate-900 px-5 font-bold text-white transition-all hover:bg-slate-800 active:scale-95 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="h-5 w-5" /> Yangi To'lov
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="rounded-[2rem] border border-slate-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <Table>
          <TableHeader>
            <TableRow className="border-slate-50 hover:bg-transparent dark:border-slate-800">
              <TableHead className="py-5 pl-8 font-bold text-slate-400">
                TALABA
              </TableHead>
              <TableHead className="font-bold text-slate-400">GURUH</TableHead>
              <TableHead className="font-bold text-slate-400">MIQDOR</TableHead>
              <TableHead className="font-bold text-slate-400">
                USUL / SANA
              </TableHead>
              <TableHead className="pr-8 text-right font-bold text-slate-400">
                HOLAT
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow
                  key={i}
                  className="animate-pulse border-slate-50 dark:border-slate-800"
                >
                  <TableCell className="py-6 pl-8">
                    <div className="h-4 w-32 rounded bg-slate-100 dark:bg-slate-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
                  </TableCell>
                  <TableCell>
                    <div className="h-4 w-24 rounded bg-slate-100 dark:bg-slate-800" />
                  </TableCell>
                  <TableCell className="pr-8 text-right">
                    <div className="ml-auto h-4 w-16 rounded bg-slate-100 dark:bg-slate-800" />
                  </TableCell>
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-20 text-center">
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-300 dark:bg-slate-900">
                      <Ghost className="h-10 w-10" />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                      Ma'lumotlar topilmadi
                    </h3>
                    <p className="text-sm text-slate-400">
                      Ushbu oy uchun hali hech qanday to'lov yoki qarzdorlik
                      yo'q.
                    </p>
                  </motion.div>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((r, idx) => (
                <TableRow
                  key={getId(r) || idx}
                  className="group border-slate-50 transition-colors hover:bg-slate-50/50 dark:border-slate-900 dark:hover:bg-slate-900/50"
                >
                  <TableCell className="py-5 pl-8">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 font-bold text-emerald-600 dark:bg-emerald-500/10">
                        {getStudentName(r).charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-slate-900 dark:text-white">
                          {getStudentName(r)}
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                          ID: {getId(r).slice(-6)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                      {getGroupName(r)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="font-black text-slate-900 dark:text-white">
                      {(r.amount ?? r.debt ?? 0).toLocaleString()}{" "}
                      <span className="text-[10px] text-slate-400">UZS</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
                      {r.method || "Kredit"}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {r.date || filterMonth}
                    </div>
                  </TableCell>
                  <TableCell className="pr-8 text-right">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-black uppercase tracking-tighter",
                        r.amount
                          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20"
                          : "bg-rose-100 text-rose-700 dark:bg-rose-500/20",
                      )}
                    >
                      {r.amount ? "To'landi" : "Qarzdor"}
                      <ArrowUpRight className="h-3 w-3" />
                    </span>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Add Payment Dialog */}
      <Dialog
        open={open}
        onOpenChange={(v) => {
          setOpen(v);
          if (v) resetModal();
        }}
      >
        <DialogContent className="max-w-2xl overflow-hidden rounded-[2.5rem] border-none p-0 shadow-2xl">
          <div className="bg-slate-900 p-8 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500">
                <Wallet className="h-6 w-6 text-white" />
              </div>
              <div>
                <DialogTitle className="text-2xl font-black">
                  To'lovni Qabul Qilish
                </DialogTitle>
                <DialogDescription className="text-slate-400">
                  Tizimga yangi to'lov ma'lumotlarini kiritish
                </DialogDescription>
              </div>
            </div>
          </div>

          <div className="grid gap-6 p-8 dark:bg-slate-950">
            {/* Student Search */}
            <div className="space-y-2">
              <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                Talabani tanlang
              </label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <Input
                  value={picked ? getStudentName(picked) : q}
                  onChange={(e) => {
                    setPicked(null);
                    setQ(e.target.value);
                  }}
                  placeholder="Ism yoki telefon orqali..."
                  className="h-14 rounded-2xl border-none bg-slate-50 pl-12 font-bold ring-1 ring-slate-200 focus:ring-2 focus:ring-emerald-500 dark:bg-slate-900 dark:ring-slate-800"
                />
                {!picked && (students.length > 0 || searching) && (
                  <div className="absolute top-16 z-50 w-full rounded-2xl border border-slate-100 bg-white p-2 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                    {searching ? (
                      <div className="p-4 text-center text-sm font-bold animate-pulse">
                        Qidirilmoqda...
                      </div>
                    ) : (
                      students.map((s) => (
                        <button
                          key={getId(s)}
                          onClick={() => {
                            setPicked(s);
                            setStudents([]);
                          }}
                          className="flex w-full items-center justify-between rounded-xl p-3 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                          <span className="font-bold">{getStudentName(s)}</span>
                          <span className="text-xs text-slate-400">
                            {s.phone}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-emerald-500">
                  Guruh nomi
                </label>
                <Input
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Masalan: Frontend-12"
                  className="h-12 rounded-xl border-none bg-slate-50 font-bold ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                  To'lov miqdori (UZS)
                </label>
                <Input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="h-12 rounded-xl border-none bg-slate-50 font-black ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                  To'lov usuli
                </label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="h-12 w-full rounded-xl border-none bg-slate-50 px-3 font-bold ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                >
                  <option>Naqd</option>
                  <option>Plastik</option>
                  <option>Click</option>
                  <option>Payme</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-indigo-500">
                  Oy uchun
                </label>
                <Input
                  type="month"
                  value={payMonth}
                  onChange={(e) => setPayMonth(e.target.value)}
                  className="h-12 rounded-xl border-none bg-slate-50 font-bold ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-black uppercase tracking-widest text-slate-400">
                  Sana
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-12 rounded-xl border-none bg-slate-50 font-bold ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-800"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setOpen(false)}
                className="h-12 rounded-xl font-bold"
              >
                Bekor qilish
              </Button>
              <Button
                onClick={submitPayment}
                className="h-12 rounded-xl bg-emerald-600 px-10 font-black text-white hover:bg-emerald-700"
              >
                TO'LOVNI SAQLASH
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
