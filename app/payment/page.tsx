"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { PAYMENT_METHODS, type ServiceDB } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { PAYMENT_ICONS, SERVICE_ICONS } from "@/lib/icons";

export default function PaymentPage() {
  const router = useRouter();
  const [service, setService] = useState<ServiceDB | null>(null);

  useEffect(() => {
    const s = localStorage.getItem("service");
    if (!s) { router.replace("/services"); return; }
    setService(JSON.parse(s));
  }, [router]);

  function handleSelect(method: string) {
    localStorage.setItem("payment_method", method);
    router.push("/schedule");
  }

  if (!service) return null;
  const ServiceIcon = SERVICE_ICONS[service.icon_name] ?? Sparkles;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        <ProgressIndicator current={3} total={5} />
        <Card className="mb-6 flex items-center gap-4">
          <div className="rounded-2xl bg-secondary p-3">
            <ServiceIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <p className="text-xs text-accent/60 uppercase tracking-wide">Serviço</p>
            <p className="font-display text-lg">{service.name}</p>
            <p className="text-sm text-accent">{formatPrice(service.price)} · {service.duration_minutes} min</p>
          </div>
        </Card>
        <h2 className="font-display text-xl text-center mb-4">Forma de pagamento</h2>
        <div className="space-y-3">
          {PAYMENT_METHODS.map((p) => {
            const Icon = PAYMENT_ICONS[p.iconName];
            return (
              <button
                key={p.id}
                onClick={() => handleSelect(p.id)}
                className="w-full flex items-center gap-4 rounded-2xl bg-white p-4 shadow-soft hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="rounded-xl bg-secondary p-3">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <span className="font-medium">{p.name}</span>
              </button>
            );
          })}
        </div>
        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => router.push("/professional")}>
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </div>
      </div>
    </main>
  );
}
