"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import type { Professional, ServiceDB } from "@/lib/types";

export default function ProfessionalPage() {
  const router = useRouter();
  const [service, setService] = useState<ServiceDB | null>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const s = localStorage.getItem("service");
    if (!s) { router.replace("/services"); return; }
    setService(JSON.parse(s));
    fetch("/api/admin/professionals")
      .then((r) => r.json())
      .then((d) => setProfessionals((d.professionals ?? []).filter((p: Professional) => p.active)))
      .finally(() => setLoading(false));
  }, [router]);

  function handleSelect(p: Professional | null) {
    localStorage.setItem("professional", p ? JSON.stringify(p) : "null");
    router.push("/payment");
  }

  if (!service) return null;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        <ProgressIndicator current={2} total={5} />
        <h1 className="font-display text-2xl text-center mb-2">Escolha a profissional</h1>
        <p className="text-center text-accent/70 text-sm mb-6">
          Selecione sua preferência ou deixe o salão decidir
        </p>
        {loading ? (
          <p className="text-center text-accent/70 py-8">Carregando...</p>
        ) : (
          <div className="space-y-3">
            {professionals.map((p) => (
              <button
                key={p.id}
                onClick={() => handleSelect(p)}
                className="w-full flex items-center gap-4 rounded-2xl bg-white p-4 shadow-soft hover:shadow-md hover:-translate-y-0.5 transition-all"
              >
                <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                  <User className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <p className="font-medium text-foreground">{p.name}</p>
                  {p.specialty && <p className="text-sm text-accent/70">{p.specialty}</p>}
                </div>
              </button>
            ))}
            <button
              onClick={() => handleSelect(null)}
              className="w-full flex items-center gap-4 rounded-2xl bg-secondary/50 border border-dashed border-secondary p-4 hover:bg-secondary transition-colors"
            >
              <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center flex-shrink-0">
                <User className="w-6 h-6 text-accent/50" />
              </div>
              <div className="text-left">
                <p className="font-medium text-foreground/70">Sem preferência</p>
                <p className="text-sm text-accent/60">O salão escolhe a disponível</p>
              </div>
            </button>
          </div>
        )}
        <div className="mt-6 text-center">
          <Button variant="ghost" onClick={() => router.push("/services")}>
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </div>
      </div>
    </main>
  );
}
