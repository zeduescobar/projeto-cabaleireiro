"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Phone, Mail, Calendar, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Client } from "@/lib/types";
import type { Appointment } from "@/lib/types";
import { formatDatePTBR } from "@/lib/utils";

export default function AdminClientsPage() {
  const router = useRouter();
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Client | null>(null);
  const [history, setHistory] = useState<Appointment[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") {
      router.replace("/admin");
      return;
    }
    load("");
  }, [router]);

  async function load(q: string) {
    setLoading(true);
    const params = q ? `?search=${encodeURIComponent(q)}` : "";
    const d = await fetch(`/api/admin/clients${params}`).then((r) => r.json());
    setClients(d.clients ?? []);
    setLoading(false);
  }

  // Debounced search
  useEffect(() => {
    const t = setTimeout(() => load(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  async function openClient(c: Client) {
    setSelected(c);
    setLoadingHistory(true);
    const d = await fetch(`/api/appointments/client?client_id=${c.id}`).then((r) => r.json());
    setHistory(d.appointments ?? []);
    setLoadingHistory(false);
  }

  return (
    <>
      <h1 className="font-display text-3xl mb-6">Clientes</h1>

      <div className="mb-4 relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-accent/50" />
        <input
          className="w-full rounded-2xl border border-secondary bg-white pl-9 pr-4 py-3 text-sm focus:border-primary focus:outline-none"
          placeholder="Buscar por nome, telefone ou e-mail..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <p className="text-center text-accent/70 py-8">Carregando...</p>
      ) : clients.length === 0 ? (
        <p className="text-center text-accent/60 py-8">Nenhum cliente encontrado</p>
      ) : (
        <div className="space-y-2">
          {clients.map((c) => (
            <Card
              key={c.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => openClient(c)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <div className="flex flex-wrap gap-3 mt-1 text-sm text-accent/70">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" />
                      {c.phone}
                    </span>
                    {c.email && (
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {c.email}
                      </span>
                    )}
                  </div>
                </div>
                <span className="text-xs text-accent/40">
                  {format(parseISO(c.created_at), "dd/MM/yyyy", { locale: ptBR })}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <p className="text-xs text-accent/40 text-center mt-4">
        {clients.length} cliente(s)
      </p>

      {/* Client Detail Modal */}
      {selected && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-3xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-xl">
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-secondary">
              <div>
                <h2 className="font-display text-xl">{selected.name}</h2>
                <div className="flex gap-3 text-sm text-accent/70 mt-0.5">
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5" />
                    {selected.phone}
                  </span>
                  {selected.email && (
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {selected.email}
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-2 rounded-full hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5 text-accent" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 px-6 py-4">
              <h3 className="font-display text-base mb-3 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-primary" />
                Histórico de agendamentos
              </h3>
              {loadingHistory ? (
                <p className="text-center text-accent/70 py-6">Carregando...</p>
              ) : history.length === 0 ? (
                <p className="text-center text-accent/60 py-6">Sem agendamentos</p>
              ) : (
                <div className="space-y-2">
                  {history.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between bg-secondary/50 rounded-xl px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">{a.service}</p>
                        <p className="text-accent/60">
                          {formatDatePTBR(parseISO(a.date))} às {a.time}
                          {a.professionals && ` · ${a.professionals.name}`}
                        </p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${
                          a.status === "confirmed" ? "bg-green-100 text-green-700" :
                          a.status === "completed" ? "bg-blue-100 text-blue-700" :
                          a.status === "cancelled" ? "bg-red-100 text-red-700" :
                          "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {a.status === "confirmed" ? "Confirmado" :
                         a.status === "completed" ? "Concluído" :
                         a.status === "cancelled" ? "Cancelado" : a.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
