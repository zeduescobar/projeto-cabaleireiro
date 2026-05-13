"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Search } from "lucide-react";
import { isToday, isThisWeek, parseISO, format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { AppointmentCard } from "@/components/AppointmentCard";
import { Input } from "@/components/ui/Input";
import type { Appointment } from "@/lib/types";
import { formatDatePTBR } from "@/lib/utils";

type Filter = "today" | "week" | "month" | "search";

export default function Dashboard() {
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [filter, setFilter] = useState<Filter>("today");
  const [search, setSearch] = useState("");
  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") { router.replace("/admin"); return; }
    fetch("/api/appointments")
      .then((r) => r.json())
      .then((d) => setAppointments(d.appointments ?? []))
      .finally(() => setLoading(false));
  }, [router]);

  function handleStatusChange(id: string, status: string) {
    setAppointments((prev) => prev.map((a) => a.id === id ? { ...a, status } : a));
  }

  const filtered = useMemo(() => {
    const today = new Date();
    let list = appointments;
    if (filter === "today") list = list.filter((a) => isToday(parseISO(a.date)));
    else if (filter === "week") list = list.filter((a) => isThisWeek(parseISO(a.date), { weekStartsOn: 1 }));
    else if (filter === "month") {
      if (selectedDay) list = list.filter((a) => isSameDay(parseISO(a.date), selectedDay));
      else list = list.filter((a) => {
        const d = parseISO(a.date);
        return d >= startOfMonth(today) && d <= endOfMonth(today);
      });
    } else if (filter === "search") {
      const q = search.toLowerCase();
      if (q) list = list.filter((a) =>
        a.clients?.name?.toLowerCase().includes(q) ||
        a.clients?.phone?.includes(q) ||
        a.service.toLowerCase().includes(q)
      );
    }
    return list.filter((a) => a.date >= today.toISOString().slice(0, 10) || filter === "search");
  }, [appointments, filter, search, selectedDay]);

  const grouped = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    filtered.forEach((a) => {
      if (!map.has(a.date)) map.set(a.date, []);
      map.get(a.date)!.push(a);
    });
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filtered]);

  // Para o calendário mensal
  const today = new Date();
  const monthDays = eachDayOfInterval({ start: startOfMonth(today), end: endOfMonth(today) });
  const countByDay = useMemo(() => {
    const map: Record<string, number> = {};
    appointments.forEach((a) => { map[a.date] = (map[a.date] ?? 0) + 1; });
    return map;
  }, [appointments]);
  const firstDow = startOfMonth(today).getDay();

  const FILTERS: { key: Filter; label: string }[] = [
    { key: "today", label: "Hoje" },
    { key: "week", label: "Semana" },
    { key: "month", label: "Mês" },
    { key: "search", label: "Buscar" },
  ];

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-3xl">Agenda</h1>
        <p className="text-accent/70 text-sm">Studio Bella Pri</p>
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {FILTERS.map(({ key, label }) => (
          <button key={key} onClick={() => { setFilter(key); setSelectedDay(null); }}
            className={`rounded-full px-4 py-2 text-sm font-medium transition flex items-center gap-1.5 ${
              filter === key ? "bg-primary text-white" : "bg-secondary text-accent hover:bg-primary/20"
            }`}>
            {key === "search" && <Search className="w-3.5 h-3.5" />}
            {label}
          </button>
        ))}
      </div>

      {filter === "search" && (
        <div className="mb-4">
          <Input
            placeholder="Buscar por nome, telefone ou serviço..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      )}

      {filter === "month" && (
        <div className="bg-white rounded-3xl shadow-soft p-4 mb-4">
          <p className="text-center font-display text-lg mb-3 capitalize">
            {format(today, "MMMM yyyy", { locale: ptBR })}
          </p>
          <div className="grid grid-cols-7 gap-1 text-center text-xs text-accent/60 mb-2">
            {["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"].map((d) => <div key={d}>{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstDow }).map((_, i) => <div key={`e${i}`} />)}
            {monthDays.map((day) => {
              const key = format(day, "yyyy-MM-dd");
              const count = countByDay[key] ?? 0;
              const isSelected = selectedDay && isSameDay(day, selectedDay);
              const isPast = day < new Date(today.getFullYear(), today.getMonth(), today.getDate());
              return (
                <button key={key} onClick={() => setSelectedDay(isSelected ? null : day)}
                  className={`relative rounded-xl p-1.5 text-sm transition-colors ${
                    isSelected ? "bg-primary text-white" :
                    isToday(day) ? "bg-secondary font-bold text-foreground" :
                    isPast ? "text-accent/30" : "hover:bg-secondary text-foreground"
                  }`}>
                  {format(day, "d")}
                  {count > 0 && (
                    <span className={`absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full ${isSelected ? "bg-white" : "bg-primary"}`} />
                  )}
                </button>
              );
            })}
          </div>
          {selectedDay && (
            <p className="text-center text-xs text-accent/60 mt-2">
              {formatDatePTBR(selectedDay)} — {countByDay[format(selectedDay, "yyyy-MM-dd")] ?? 0} agendamento(s)
            </p>
          )}
        </div>
      )}

      {loading ? (
        <p className="text-center text-accent/70">Carregando...</p>
      ) : grouped.length === 0 ? (
        <div className="text-center py-12 text-accent/60">
          <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>Nenhum agendamento encontrado</p>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([date, items]) => (
            <section key={date}>
              <h2 className="font-display text-lg mb-3 text-accent">
                {formatDatePTBR(parseISO(date))}
              </h2>
              <div className="space-y-3">
                {items.map((a) => (
                  <AppointmentCard key={a.id} appointment={a} onStatusChange={handleStatusChange} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
