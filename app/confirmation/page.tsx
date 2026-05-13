"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Calendar, Clock, CreditCard, Scissors, User, Plus, History } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { getPaymentMethodName } from "@/lib/utils";
import type { Client } from "@/lib/types";

export default function ConfirmationPage() {
  const router = useRouter();
  const [appointment, setAppointment] = useState<any>(null);
  const [client, setClient] = useState<Client | null>(null);

  useEffect(() => {
    const a = localStorage.getItem("appointment");
    const c = localStorage.getItem("client");
    if (!a || !c) { router.replace("/"); return; }
    setAppointment(JSON.parse(a));
    setClient(JSON.parse(c));
  }, [router]);

  function handleNew() {
    const client = localStorage.getItem("client");
    // Clear booking session but keep client logged in
    ["service", "professional", "payment_method", "appointment"].forEach((k) =>
      localStorage.removeItem(k)
    );
    if (client) localStorage.setItem("client", client);
    router.push("/services");
  }

  function handleHistory() {
    router.push("/history");
  }

  if (!appointment || !client) return null;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        <ProgressIndicator current={5} total={5} />
        <Card className="text-center space-y-4">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-green-100 mx-auto">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
          <div>
            <h1 className="font-display text-3xl">Agendamento confirmado!</h1>
            <p className="text-accent/70 mt-1">Esperamos você em breve 💕</p>
          </div>

          <div className="text-left space-y-3 bg-secondary/50 rounded-2xl p-4">
            <Row icon={<User className="w-4 h-4" />} label="Cliente" value={client.name} />
            <Row icon={<Scissors className="w-4 h-4" />} label="Serviço" value={appointment.serviceName ?? appointment.service} />
            {appointment.professionalName && (
              <Row icon={<User className="w-4 h-4" />} label="Profissional" value={appointment.professionalName} />
            )}
            <Row icon={<CreditCard className="w-4 h-4" />} label="Pagamento" value={getPaymentMethodName(appointment.payment_method)} />
            <Row icon={<Calendar className="w-4 h-4" />} label="Data" value={appointment.dateLabel ?? appointment.date} />
            <Row icon={<Clock className="w-4 h-4" />} label="Horário" value={appointment.time} />
          </div>

          <div className="flex flex-col gap-2">
            <Button fullWidth onClick={handleNew}>
              <Plus className="w-5 h-5" />
              Novo Agendamento
            </Button>
            <Button fullWidth variant="outline" onClick={handleHistory}>
              <History className="w-5 h-5" />
              Ver meus agendamentos
            </Button>
          </div>
        </Card>
      </div>
    </main>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="text-primary mt-1">{icon}</div>
      <div className="flex-1">
        <p className="text-xs text-accent/60 uppercase tracking-wide">{label}</p>
        <p className="font-medium">{value}</p>
      </div>
    </div>
  );
}
