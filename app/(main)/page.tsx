"use client";

import React from "react";
import {
  TrendingUp,
  Zap,
  MoreVertical,
  Plus,
  Search,
  CheckCircle2,
  MoreHorizontal,
  Filter,
  Download,
  Mail,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from "recharts";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const data = [
  { name: "Du", students: 400, attendance: 240 },
  { name: "Se", students: 300, attendance: 139 },
  { name: "Ch", students: 200, attendance: 980 },
  { name: "Pa", students: 278, attendance: 390 },
  { name: "Ju", students: 189, attendance: 480 },
  { name: "Sh", students: 239, attendance: 380 },
  { name: "Ya", students: 349, attendance: 430 },
];

const barData = [
  { name: "Frontend", value: 45 },
  { name: "Backend", value: 30 },
  { name: "Design", value: 15 },
  { name: "Mobile", value: 10 },
];

const COLORS = ["#6366f1", "#3b82f6", "#8b5cf6", "#a855f7"];

const students = [
  {
    id: 1,
    name: "Aliyev Ali",
    email: "ali@gmail.com",
    course: "Frontend React",
    status: "Faol",
    progress: 85,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Ali",
  },
  {
    id: 2,
    name: "Valiyeva Gulnoza",
    email: "gulnoza@mail.ru",
    course: "UI/UX Design",
    status: "Kutilmoqda",
    progress: 40,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Gulnoza",
  },
  {
    id: 3,
    name: "Karimov Sherzod",
    email: "sher@dev.uz",
    course: "Python Backend",
    status: "Tugallangan",
    progress: 100,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Sherzod",
  },
  {
    id: 4,
    name: "Sodiqov Jasur",
    email: "jasur@it.uz",
    course: "Mobile Flutter",
    status: "Qarzdor",
    progress: 12,
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jasur",
  },
];

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Faol: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 ring-emerald-500/20",
    Kutilmoqda:
      "bg-amber-500/10 text-amber-600 dark:text-amber-400 ring-amber-500/20",
    Tugallangan:
      "bg-blue-500/10 text-blue-600 dark:text-blue-400 ring-blue-500/20",
    Qarzdor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 ring-rose-500/20",
  };

  const icons: Record<string, React.ReactNode> = {
    Faol: <CheckCircle2 className="h-3 w-3" />,
    Kutilmoqda: <Clock className="h-3 w-3" />,
    Tugallangan: <CheckCircle2 className="h-3 w-3" />,
    Qarzdor: <AlertCircle className="h-3 w-3" />,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ring-1",
        styles[status] || "bg-slate-500/10 text-slate-500 ring-slate-500/20",
      )}
    >
      {icons[status] || <AlertCircle className="h-3 w-3" />}
      {status}
    </span>
  );
}

function StudentsTable() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white dark:bg-slate-900 rounded-[2rem] shadow-sm ring-1 ring-slate-200 dark:ring-slate-800 overflow-hidden"
    >
      <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            Talabalar Ro&apos;yxati
          </h2>
          <p className="text-xs text-slate-500 mt-1 font-medium text-indigo-500 uppercase tracking-widest">
            Jami: 1,284 nafar
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            <input
              type="text"
              placeholder="Ism bo'yicha qidirish..."
              className="h-10 w-full sm:w-64 pl-10 pr-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none"
            />
          </div>

          <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
            <Filter className="h-4 w-4" />
          </button>

          <button className="h-10 w-10 flex items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all">
            <Download className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 dark:bg-slate-800/50">
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Talaba
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Kurs
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                Holat
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                O&apos;zlashtirish
              </th>
              <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-widest text-slate-400 text-right">
                Amallar
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {students.map((student, idx) => (
              <tr
                key={student.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group"
              >
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={student.image}
                      alt=""
                      className="h-10 w-10 rounded-xl bg-slate-100 dark:bg-slate-800"
                    />
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-400 font-medium">
                        {student.email}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4">
                  <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                    {student.course}
                  </span>
                </td>

                <td className="px-6 py-4">
                  <StatusBadge status={student.status} />
                </td>

                <td className="px-6 py-4">
                  <div className="w-32 space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-slate-500">
                      <span>{student.progress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${student.progress}%` }}
                        transition={{ duration: 1, delay: idx * 0.1 }}
                        className={cn(
                          "h-full rounded-full shadow-[0_0_8px_rgba(99,102,241,0.4)]",
                          student.progress > 80
                            ? "bg-indigo-500"
                            : student.progress > 40
                              ? "bg-amber-500"
                              : "bg-rose-500",
                        )}
                      />
                    </div>
                  </div>
                </td>

                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="h-8 w-8 flex items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white transition-all">
                      <Mail className="h-4 w-4" />
                    </button>
                    <button className="h-8 w-8 flex items-center justify-center rounded-lg bg-slate-50 dark:bg-slate-800 text-slate-500 hover:bg-slate-900 hover:text-white dark:hover:bg-slate-700 transition-all">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-slate-50/50 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800 text-center">
        <button className="text-xs font-bold text-slate-400 hover:text-indigo-500 transition-colors uppercase tracking-widest">
          Barcha talabalarni yuklash
        </button>
      </div>
    </motion.div>
  );
}

export default function Asosiy() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between bg-white dark:bg-slate-900 p-6 rounded-3xl ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
            Boshqaruv Paneli
          </h1>
          <p className="text-sm font-medium text-slate-500">
            Tizimdagi barcha jarayonlar nazorat ostida.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative hidden lg:block">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              placeholder="Qidiruv..."
              className="h-10 w-64 rounded-xl bg-slate-100 dark:bg-slate-800 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
          </div>

          <button className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 hover:scale-105 active:scale-95 transition-all">
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl bg-white dark:bg-slate-900 p-6 ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Talabalar dinamikasi
              </h3>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-bold mt-1">
                Haftalik hisobot
              </p>
            </div>

            <div className="flex gap-2">
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-indigo-500" />
                <span className="text-[10px] font-bold text-slate-500">
                  Yangilar
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="h-2 w-2 rounded-full bg-indigo-200" />
                <span className="text-[10px] font-bold text-slate-500">
                  Ketganlar
                </span>
              </div>
            </div>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data}>
                <defs>
                  <linearGradient
                    id="colorStudents"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                  opacity={0.5}
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 12, fill: "#94a3b8" }}
                  dy={10}
                />
                <YAxis hide />

                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "none",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#818cf8" }}
                />

                <Area
                  type="monotone"
                  dataKey="students"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorStudents)"
                />

                <Area
                  type="monotone"
                  dataKey="attendance"
                  stroke="#cbd5e1"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="transparent"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-3xl bg-white dark:bg-slate-900 p-6 ring-1 ring-slate-200 dark:ring-slate-800 shadow-sm">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-2">
            Yo&apos;nalishlar
          </h3>
          <p className="text-sm text-slate-500 mb-8">
            Ommabop kurslar taqsimoti
          </p>

          <div className="h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <Bar dataKey="value" radius={[10, 10, 10, 10]} barSize={40}>
                  {barData.map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Bar>

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 10, fill: "#94a3b8" }}
                />

                <Tooltip cursor={{ fill: "transparent" }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-4 space-y-3">
            {barData.map((item, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: COLORS[i] }}
                  />
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {item.name}
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  {item.value}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-3xl bg-indigo-50 dark:bg-indigo-500/5 p-6 border border-indigo-100 dark:border-indigo-500/10">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-indigo-900 dark:text-indigo-100 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5" />
              Tezkor Vazifalar
            </h3>
            <MoreVertical className="h-4 w-4 text-indigo-400" />
          </div>

          <div className="space-y-3">
            {[
              "Shartnomalarni yangilash",
              "Yangi mentorlar bilan suhbat",
              "Oylik hisobotni yakunlash",
            ].map((task, i) => (
              <div
                key={i}
                className="flex items-center gap-3 bg-white dark:bg-slate-900 p-3 rounded-2xl shadow-sm border border-indigo-100/50 dark:border-slate-800"
              >
                <div className="h-5 w-5 rounded-full border-2 border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center">
                  {i === 0 && (
                    <div className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  )}
                </div>

                <span
                  className={cn(
                    "text-sm font-medium",
                    i === 0
                      ? "text-slate-900 dark:text-slate-100"
                      : "text-slate-400 line-through",
                  )}
                >
                  {task}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-emerald-500 rounded-3xl p-6 text-white flex flex-col justify-between overflow-hidden relative">
            <TrendingUp className="h-10 w-10 opacity-20 absolute -right-2 -top-2 rotate-12" />
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">
              Davomat
            </span>
            <h4 className="text-3xl font-black mt-2">94%</h4>
            <p className="text-[10px] mt-4 bg-white/20 w-fit px-2 py-1 rounded-full">
              +2% o&apos;tgan haftaga nisbatan
            </p>
          </div>

          <div className="bg-slate-900 dark:bg-indigo-600 rounded-3xl p-6 text-white flex flex-col justify-between overflow-hidden relative">
            <Zap className="h-10 w-10 opacity-20 absolute -right-2 -top-2 rotate-12 fill-white" />
            <span className="text-xs font-bold uppercase tracking-wider opacity-80">
              Aktiv darslar
            </span>
            <h4 className="text-3xl font-black mt-2">128</h4>
            <p className="text-[10px] mt-4 bg-white/20 w-fit px-2 py-1 rounded-full">
              Hozirgi vaqtda
            </p>
          </div>
        </div>
      </div>

      <StudentsTable />
    </motion.div>
  );
}
