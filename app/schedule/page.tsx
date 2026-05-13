"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { format } from "date-fns";
import { ArrowLeft, Calendar, Check, User } from "lucide-react";
import { toast } from "sonner";
import "react-day-picker/dist/style.css";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { TimeSlotPicker } from "@/components/TimeSlotPicker";
import { isBlockedWeekday, formatDatePTBR } from "@/lib/utils";
import type { Client, ServiceDB, Professional } from "@/lib/types";

export default function SchedulePage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [service, setService] = useState<ServiceDB | null>(null);
  const [professional, setProfessional] = useState<Professional | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>();
  const [slots, setSlots] = useState<string[]>([]);
  const [selectedTime, setSelectedTime] = useState<string | undefined>();
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    const c = localStorage.getItem("client");
    const s = localStorage.getItem("service");
    const p = localStorage.getItem("payment_method");
    const prof = localStorage.getItem("professional");
    if (!c || !s || !p) { router.replace("/"); return; }
    setClient(JSON.parse(c));
    setService(JSON.parse(s));
    setPaymentMethod(p);
    if (prof && prof !== "null") setProfessional(JSON.parse(prof));
    fetch("/api/admin/blocked-dates")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.dates)) {
          setBlockedDates(d.dates.map((x: any) => new Date(x.date + "T00:00:00")));
        }
      });
  }, [router]);

  useEffect(() => {
    if (!date || !service) { setSlots([]); return; }
    setLoadingSlots(true);
    setSelectedTime(undefined);
    const iso = format(date, "yyyy-MM-dd");
    const profParam = professional ? `&professional_id=${professional.id}` : "";
    const durParam = service ? `&duration=${service.duration_minutes}` : "";
    fetch(`/api/slots?date=${iso}${profParam}${durParam}`)
      .then((r) => r.json())
      .then((d) => setSlots(d.slots ?? []))
      .finally(() => setLoadingSlots(false));
  }, [date, professional, service]);

  async function handleConfirm() {
    if (!client || !service || !paymentMethod || !date || !selectedTime) return;
    setConfirming(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          client_id: client.id,
          service: service.name,
          payment_method: paymentMethod,
          date: format(date, "yyyy-MM-dd"),
          time: selectedTime,
          professional_id: professional?.id ?? null,
          service_duration_minutes: service.duration_minutes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao confirmar agendamento");
        return;
      }
      localStorage.setItem("appointment", JSON.stringify({
        ...data.appointment,
        serviceName: service.name,
        dateLabel: formatDatePTBR(date),
        professionalName: professional?.name ?? null,
      }));
      router.push("/confirmation");
    } finally {
      setConfirming(false);
    }
  }

  if (!client || !service) return null;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-2xl">
        <ProgressIndicator current={4} total={5} />
        {professional && (
          <Card className="mb-4 flex items-center gap-3 py-3">
            <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center">
              <User className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-accent/60">Profissional</p>
              <p className="font-medium">{professional.name}</p>
            </div>
          </Card>
        )}
        <Card className="mb-4">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-5 h-5 text-primary" />
            <h2 className="font-display text-xl">Escolha a data</h2>
          </div>
          <div className="flex justify-center">
            <DayPicker
              mode="single"
              locale={ptBR}
              selected={date}
              onSelect={setDate}
              fromDate={new Date()}
              disabled={[
                { before: new Date() },
                (d) => isBlockedWeekday(d),
                ...blockedDates,
              ]}
            />
          </div>
        </Card>

        {date && (
          <Card className="mb-4">
            <h3 className="font-display text-lg mb-3">
              Horários — {formatDatePTBR(date)}
            </h3>
            {loadingSlots ? (
              <p className="text-center text-accent/70 py-4">Carregando...</p>
            ) : (
              <TimeSlotPicker slots={slots} selected={selectedTime} onSelect={setSelectedTime} />
            )}
          </Card>
        )}

        {selectedTime && (
          <Button fullWidth onClick={handleConfirm} disabled={confirming}>
            <Check className="w-5 h-5" />
            {confirming ? "Confirmando..." : "Confirmar Agendamento"}
          </Button>
        )}

        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => router.push("/payment")}>
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </div>
      </div>
    </main>
  );
}
