"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DollarSign, TrendingUp, Users, Scissors, CreditCard } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { formatPrice, getPaymentMethodName } from "@/lib/utils";

type Period = "today" | "week" | "month";

interface FinancialData {
  totalRevenue: number;
  totalAppointments: number;
  byService: { name: string; count: number; revenue: number }[];
  byProfessional: { name: string; count: number; revenue: number; commission: number; commission_rate: number }[];
  byPayment: { method: string; count: number; revenue: number }[];
  period: string;
  fromDate: string;
}

export default function FinancialPage() {
  const router = useRouter();
  const [data, setData] = useState<FinancialData | null>(null);
  const [period, setPeriod] = useState<Period>("month");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") { router.replace("/admin"); return; }
  }, [router]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/admin/financial?period=${period}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, [period]);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-display text-3xl">Financeiro</h1>
        <div className="flex gap-2">
          {(["today", "week", "month"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                period === p ? "bg-primary text-white" : "bg-secondary text-accent hover:bg-primary/20"
              }`}
            >
              {p === "today" ? "Hoje" : p === "week" ? "7 dias" : "Mês"}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-center text-accent/70 py-10">Carregando...</p>
      ) : !data ? null : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="flex items-center gap-4">
              <div className="rounded-2xl bg-green-100 p-3">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-accent/60 uppercase tracking-wide">Receita</p>
                <p className="font-display text-2xl">{formatPrice(data.totalRevenue)}</p>
              </div>
            </Card>
            <Card className="flex items-center gap-4">
              <div className="rounded-2xl bg-secondary p-3">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <div>
                <p className="text-xs text-accent/60 uppercase tracking-wide">Atendimentos</p>
                <p className="font-display text-2xl">{data.totalAppointments}</p>
              </div>
            </Card>
          </div>

          {data.byProfessional.length > 0 && (
            <Card>
              <div className="flex items-center gap-2 mb-4">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="font-display text-xl">Por Profissional</h2>
              </div>
              <div className="space-y-3">
                {data.byProfessional.map((p) => (
                  <div key={p.name} className="flex items-center justify-between py-2 border-b border-secondary last:border-0">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-xs text-accent/60">{p.count} atendimento{p.count !== 1 ? "s" : ""} · {p.commission_rate}% comissão</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-foreground">{formatPrice(p.revenue)}</p>
                      <p className="text-xs text-primary">comissão: {formatPrice(p.commission)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <Scissors className="w-5 h-5 text-primary" />
              <h2 className="font-display text-xl">Por Serviço</h2>
            </div>
            <div className="space-y-2">
              {data.byService.map((s) => (
                <div key={s.name} className="flex items-center justify-between py-2 border-b border-secondary last:border-0">
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-xs text-accent/60">{s.count} atendimento{s.count !== 1 ? "s" : ""}</p>
                  </div>
                  <p className="font-medium">{formatPrice(s.revenue)}</p>
                </div>
              ))}
              {data.byService.length === 0 && <p className="text-center text-accent/60 py-4">Sem dados</p>}
            </div>
          </Card>

          <Card>
            <div className="flex items-center gap-2 mb-4">
              <CreditCard className="w-5 h-5 text-primary" />
              <h2 className="font-display text-xl">Por Pagamento</h2>
            </div>
            <div className="space-y-2">
              {data.byPayment.map((p) => (
                <div key={p.method} className="flex items-center justify-between py-2 border-b border-secondary last:border-0">
                  <div>
                    <p className="font-medium">{getPaymentMethodName(p.method)}</p>
                    <p className="text-xs text-accent/60">{p.count} pagamento{p.count !== 1 ? "s" : ""}</p>
                  </div>
                  <p className="font-medium">{formatPrice(p.revenue)}</p>
                </div>
              ))}
              {data.byPayment.length === 0 && <p className="text-center text-accent/60 py-4">Sem dados</p>}
            </div>
          </Card>
        </div>
      )}
    </>
  );
}
