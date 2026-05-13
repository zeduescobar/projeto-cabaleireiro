"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Scissors, User, History, XCircle, AlertTriangle } from "lucide-react";
import { parseISO } from "date-fns";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDatePTBR, getPaymentMethodName } from "@/lib/utils";
import type { Appointment, Client } from "@/lib/types";

const STATUS_LABEL: Record<string, string> = {
  confirmed: "Confirmado",
  cancelled: "Cancelado",
  completed: "Concluído",
  pending: "Pendente",
};

const STATUS_TONE: Record<string, "success" | "neutral" | "danger"> = {
  confirmed: "success",
  completed: "success",
  cancelled: "danger",
  pending: "neutral",
};

export default function HistoryPage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState<Appointment | null>(null);

  useEffect(() => {
    const c = localStorage.getItem("client");
    if (!c) { router.replace("/"); return; }
    const parsedClient = JSON.parse(c);
    setClient(parsedClient);
    loadAppointments(parsedClient.id);
  }, [router]);

  function loadAppointments(clientId: string) {
    setLoading(true);
    fetch(`/api/appointments/client?client_id=${clientId}`)
      .then((r) => r.json())
      .then((d) => setAppointments(d.appointments ?? []))
      .finally(() => setLoading(false));
  }

  async function doCancel(id: string) {
    setCancelling(id);
    setConfirmCancel(null);
    try {
      const res = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled", client_cancel: true, client_id: client?.id }),
      });
      if (res.ok) {
        toast.success("Agendamento cancelado");
        setAppointments((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status: "cancelled" } : a))
        );
      } else {
        const d = await res.json();
        toast.error(d.error ?? "Erro ao cancelar");
      }
    } finally {
      setCancelling(null);
    }
  }

  if (!client) return null;

  const upcoming = appointments.filter((a) => a.status !== "cancelled" && a.status !== "completed");
  const past = appointments.filter((a) => a.status === "cancelled" || a.status === "completed");

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" onClick={() => router.push("/services")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="font-display text-2xl">Meus Agendamentos</h1>
            <p className="text-accent/70 text-sm">{client.name}</p>
          </div>
        </div>

        {loading ? (
          <p className="text-center text-accent/70 py-10">Carregando...</p>
        ) : appointments.length === 0 ? (
          <Card className="text-center py-10">
            <History className="w-12 h-12 text-accent/30 mx-auto mb-3" />
            <p className="text-accent/60">Nenhum agendamento encontrado</p>
            <Button className="mt-4" onClick={() => router.push("/services")}>
              Agendar agora
            </Button>
          </Card>
        ) : (
          <div className="space-y-6">
            {upcoming.length > 0 && (
              <section>
                <h2 className="font-display text-lg mb-3 text-accent">Próximos</h2>
                <div className="space-y-3">
                  {upcoming.map((a) => (
                    <AppointmentItem
                      key={a.id}
                      appointment={a}
                      onCancel={() => setConfirmCancel(a)}
                      cancelling={cancelling === a.id}
                    />
                  ))}
                </div>
              </section>
            )}
            {past.length > 0 && (
              <section>
                <h2 className="font-display text-lg mb-3 text-accent/60">Histórico</h2>
                <div className="space-y-3">
                  {past.map((a) => (
                    <AppointmentItem key={a.id} appointment={a} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <div className="mt-6 text-center">
          <Button onClick={() => router.push("/services")}>
            Novo agendamento
          </Button>
        </div>
      </div>

      {/* Modal de confirmação de cancelamento */}
      {confirmCancel && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-sm shadow-xl p-6 space-y-4">
            <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 mx-auto">
              <AlertTriangle className="w-7 h-7 text-red-600" />
            </div>
            <div className="text-center">
              <h3 className="font-display text-xl">Cancelar agendamento?</h3>
              <p className="text-sm text-accent/70 mt-2">
                <strong>{confirmCancel.service}</strong>
                <br />
                {formatDatePTBR(parseISO(confirmCancel.date))} às {confirmCancel.time}
              </p>
              <p className="text-xs text-accent/50 mt-2">Esta ação não pode ser desfeita.</p>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                fullWidth
                onClick={() => setConfirmCancel(null)}
              >
                Voltar
              </Button>
              <button
                onClick={() => doCancel(confirmCancel.id)}
                className="flex-1 rounded-2xl bg-red-500 text-white px-4 py-3 text-sm font-medium hover:bg-red-600 transition-colors"
              >
                Sim, cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function AppointmentItem({
  appointment: a,
  onCancel,
  cancelling,
}: {
  appointment: Appointment;
  onCancel?: () => void;
  cancelling?: boolean;
}) {
  const canCancel = a.status === "confirmed" || a.status === "pending";
  const tone = STATUS_TONE[a.status] ?? "neutral";

  return (
    <Card className="space-y-2">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-primary" />
          <span className="font-medium">{a.service}</span>
        </div>
        <Badge tone={tone}>{STATUS_LABEL[a.status] ?? a.status}</Badge>
      </div>
      <div className="grid grid-cols-2 gap-1 text-sm text-accent/70">
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          {formatDatePTBR(parseISO(a.date))}
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-3.5 h-3.5" />
          {a.time}
        </div>
        {a.professionals && (
          <div className="flex items-center gap-1 col-span-2">
            <User className="w-3.5 h-3.5" />
            {a.professionals.name}
          </div>
        )}
      </div>
      {canCancel && onCancel && (
        <div className="pt-1">
          <button
            onClick={onCancel}
            disabled={cancelling}
            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 disabled:opacity-50"
          >
            <XCircle className="w-3.5 h-3.5" />
            {cancelling ? "Cancelando..." : "Cancelar agendamento"}
          </button>
        </div>
      )}
    </Card>
  );
}
