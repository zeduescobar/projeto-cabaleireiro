"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles, UserCircle, History, Clock, Calendar as CalendarIcon } from "lucide-react";
import { differenceInDays, parseISO } from "date-fns";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { SERVICE_ICONS } from "@/lib/icons";
import { formatPrice, formatDatePTBR } from "@/lib/utils";
import type { Client, ServiceDB, Appointment } from "@/lib/types";

export default function ServicesPage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [services, setServices] = useState<ServiceDB[]>([]);
  const [nextAppointment, setNextAppointment] = useState<Appointment | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("client");
    if (!stored) { router.replace("/"); return; }
    const c: Client = JSON.parse(stored);
    setClient(c);

    Promise.all([
      fetch("/api/services").then((r) => r.json()),
      fetch(`/api/appointments/client?client_id=${c.id}`).then((r) => r.json()),
    ])
      .then(([sData, aData]) => {
        setServices(sData.services ?? []);
        const today = new Date().toISOString().slice(0, 10);
        const upcoming = (aData.appointments ?? [])
          .filter((a: Appointment) => a.date >= today && a.status !== "cancelled" && a.status !== "completed")
          .sort((a: Appointment, b: Appointment) => (a.date + a.time).localeCompare(b.date + b.time));
        setNextAppointment(upcoming[0] ?? null);
      })
      .finally(() => setLoading(false));
  }, [router]);

  function handleSelect(s: ServiceDB) {
    localStorage.setItem("service", JSON.stringify(s));
    router.push("/professional");
  }

  if (!client) return null;

  const daysUntil = nextAppointment
    ? differenceInDays(parseISO(nextAppointment.date), new Date(new Date().toDateString()))
    : null;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <ProgressIndicator current={1} total={5} />

        {/* Header com saudação e atalhos */}
        <div className="flex items-start justify-between mb-6 gap-3">
          <div>
            <h1 className="font-display text-3xl">Olá, {client.name.split(" ")[0]}</h1>
            <p className="text-accent/70 mt-1">Escolha o serviço desejado</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => router.push("/history")}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs text-accent hover:bg-secondary transition-colors"
              title="Meus agendamentos"
            >
              <History className="w-5 h-5 text-primary" />
              <span>Histórico</span>
            </button>
            <button
              onClick={() => router.push("/profile")}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl text-xs text-accent hover:bg-secondary transition-colors"
              title="Meu perfil"
            >
              <UserCircle className="w-5 h-5 text-primary" />
              <span>Perfil</span>
            </button>
          </div>
        </div>

        {/* Próximo agendamento em destaque */}
        {nextAppointment && (
          <Card className="mb-6 bg-gradient-to-br from-primary/10 to-secondary border-l-4 border-l-primary">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-primary font-semibold uppercase tracking-wide">
                  {daysUntil === 0 ? "Hoje" : daysUntil === 1 ? "Amanhã" : `Em ${daysUntil} dias`}
                </p>
                <p className="font-display text-lg mt-1">{nextAppointment.service}</p>
                <div className="flex items-center gap-3 text-sm text-accent/80 mt-1">
                  <span className="flex items-center gap-1">
                    <CalendarIcon className="w-3.5 h-3.5" />
                    {formatDatePTBR(parseISO(nextAppointment.date))}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {nextAppointment.time}
                  </span>
                </div>
                {nextAppointment.professionals && (
                  <p className="text-xs text-accent/60 mt-1">
                    com {nextAppointment.professionals.name}
                  </p>
                )}
              </div>
              <button
                onClick={() => router.push("/history")}
                className="text-xs text-primary hover:underline whitespace-nowrap"
              >
                Ver detalhes →
              </button>
            </div>
          </Card>
        )}

        {loading ? (
          <p className="text-center text-accent/70 py-10">Carregando serviços...</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {services.map((s) => {
              const Icon = SERVICE_ICONS[s.icon_name] ?? Sparkles;
              return (
                <button
                  key={s.id}
                  onClick={() => handleSelect(s)}
                  className="group flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-soft hover:shadow-md transition-all hover:-translate-y-0.5"
                >
                  <div className="rounded-2xl bg-secondary p-4 group-hover:bg-primary/10 transition-colors">
                    <Icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="font-display text-base text-foreground">{s.name}</p>
                    {s.description && <p className="text-xs text-accent/60 mt-0.5 line-clamp-1">{s.description}</p>}
                    <p className="text-sm text-accent font-medium mt-1">{formatPrice(s.price)}</p>
                    {s.duration_minutes !== 60 && (
                      <p className="text-xs text-accent/50 mt-0.5">{s.duration_minutes} min</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => {
            localStorage.removeItem("client");
            router.push("/");
          }}>
            <ArrowLeft className="w-4 h-4" /> Sair
          </Button>
        </div>
      </div>
    </main>
  );
}
