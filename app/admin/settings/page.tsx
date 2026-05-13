"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DayPicker } from "react-day-picker";
import { ptBR } from "date-fns/locale";
import { format } from "date-fns";
import { ArrowLeft, Clock, Save, Plus, Trash2, Calendar as CalendarIcon, Building2 } from "lucide-react";
import { toast } from "sonner";
import "react-day-picker/dist/style.css";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { BlockedDate, BlockedTime } from "@/lib/types";
import { formatDatePTBR } from "@/lib/utils";

const WEEKDAYS = [
  "Domingo",
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
];

export default function SettingsPage() {
  const router = useRouter();
  const [openTime, setOpenTime] = useState("09:00");
  const [closeTime, setCloseTime] = useState("19:00");
  const [salonName, setSalonName] = useState("Studio Bella Pri");
  const [salonPhone, setSalonPhone] = useState("");
  const [salonEmail, setSalonEmail] = useState("");
  const [salonAddress, setSalonAddress] = useState("");
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);

  const [newBlock, setNewBlock] = useState({
    day_of_week: "" as string,
    start_time: "12:00",
    end_time: "13:00",
    label: "",
  });
  const [pickedDate, setPickedDate] = useState<Date | undefined>();
  const [reason, setReason] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") {
      router.replace("/admin");
      return;
    }
    refresh();
  }, [router]);

  async function refresh() {
    const [s, t, d] = await Promise.all([
      fetch("/api/admin/settings").then((r) => r.json()),
      fetch("/api/admin/blocked-times").then((r) => r.json()),
      fetch("/api/admin/blocked-dates").then((r) => r.json()),
    ]);
    if (s.settings) {
      setOpenTime(s.settings.open_time ?? "09:00");
      setCloseTime(s.settings.close_time ?? "19:00");
      setSalonName(s.settings.salon_name ?? "Studio Bella Pri");
      setSalonPhone(s.settings.salon_phone ?? "");
      setSalonEmail(s.settings.salon_email ?? "");
      setSalonAddress(s.settings.salon_address ?? "");
    }
    setBlockedTimes(t.times ?? []);
    setBlockedDates(d.dates ?? []);
  }

  async function saveHours() {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ open_time: openTime, close_time: closeTime }),
    });
    if (res.ok) toast.success("Horários salvos");
    else toast.error("Erro ao salvar");
  }

  async function saveSalonInfo() {
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        salon_name: salonName,
        salon_phone: salonPhone,
        salon_email: salonEmail,
        salon_address: salonAddress,
      }),
    });
    if (res.ok) toast.success("Informações do salão salvas");
    else toast.error("Erro ao salvar");
  }

  async function addBlockedTime() {
    const res = await fetch("/api/admin/blocked-times", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        day_of_week: newBlock.day_of_week === "" ? null : Number(newBlock.day_of_week),
        start_time: newBlock.start_time,
        end_time: newBlock.end_time,
        label: newBlock.label || null,
      }),
    });
    if (res.ok) {
      toast.success("Bloqueio adicionado");
      setNewBlock({ day_of_week: "", start_time: "12:00", end_time: "13:00", label: "" });
      refresh();
    } else toast.error("Erro ao adicionar");
  }

  async function removeBlockedTime(id: string) {
    await fetch(`/api/admin/blocked-times?id=${id}`, { method: "DELETE" });
    refresh();
  }

  async function addBlockedDate() {
    if (!pickedDate) return toast.error("Selecione uma data");
    const res = await fetch("/api/admin/blocked-dates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date: format(pickedDate, "yyyy-MM-dd"),
        reason: reason || null,
      }),
    });
    if (res.ok) {
      toast.success("Data bloqueada");
      setPickedDate(undefined);
      setReason("");
      refresh();
    } else toast.error("Erro ao bloquear");
  }

  async function removeBlockedDate(id: string) {
    await fetch(`/api/admin/blocked-dates?id=${id}`, { method: "DELETE" });
    refresh();
  }

  return (
    <main className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl">Configurações</h1>
        <Button variant="ghost" onClick={() => router.push("/admin/dashboard")}>
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Button>
      </div>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl">Informações do Salão</h2>
        </div>
        <Input
          label="Nome do salão"
          value={salonName}
          onChange={(e) => setSalonName(e.target.value)}
          placeholder="Ex: Studio Bella Pri"
        />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Telefone"
            value={salonPhone}
            onChange={(e) => setSalonPhone(e.target.value)}
            placeholder="(00) 00000-0000"
          />
          <Input
            label="E-mail"
            type="email"
            value={salonEmail}
            onChange={(e) => setSalonEmail(e.target.value)}
            placeholder="contato@salao.com"
          />
        </div>
        <Input
          label="Endereço"
          value={salonAddress}
          onChange={(e) => setSalonAddress(e.target.value)}
          placeholder="Rua Exemplo, 123 - Bairro"
        />
        <Button onClick={saveSalonInfo}>
          <Save className="w-4 h-4" /> Salvar informações
        </Button>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl">Horário de Funcionamento</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Abertura"
            type="time"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
          />
          <Input
            label="Fechamento"
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
          />
        </div>
        <Button onClick={saveHours}>
          <Save className="w-4 h-4" /> Salvar
        </Button>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Clock className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl">Bloqueios Recorrentes</h2>
        </div>
        <div className="space-y-2">
          {blockedTimes.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between bg-secondary/50 rounded-xl p-3"
            >
              <div className="text-sm">
                <p className="font-medium">
                  {b.day_of_week === null ? "Todos os dias" : WEEKDAYS[b.day_of_week]} —{" "}
                  {b.start_time} às {b.end_time}
                </p>
                {b.label && <p className="text-accent/70 text-xs">{b.label}</p>}
              </div>
              <button
                onClick={() => removeBlockedTime(b.id)}
                className="text-red-500 hover:text-red-700 p-1"
                aria-label="Remover"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {blockedTimes.length === 0 && (
            <p className="text-accent/60 text-sm text-center py-2">
              Nenhum bloqueio cadastrado
            </p>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 pt-2 border-t border-secondary">
          <div>
            <label className="block text-sm font-medium mb-2 text-accent">Dia da semana</label>
            <select
              value={newBlock.day_of_week}
              onChange={(e) => setNewBlock({ ...newBlock, day_of_week: e.target.value })}
              className="w-full rounded-xl border border-secondary bg-white px-4 py-3 focus:border-primary focus:outline-none"
            >
              <option value="">Todos os dias</option>
              {WEEKDAYS.map((d, i) => (
                <option key={i} value={i}>
                  {d}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Rótulo"
            placeholder="Ex: Almoço"
            value={newBlock.label}
            onChange={(e) => setNewBlock({ ...newBlock, label: e.target.value })}
          />
          <Input
            label="Início"
            type="time"
            value={newBlock.start_time}
            onChange={(e) => setNewBlock({ ...newBlock, start_time: e.target.value })}
          />
          <Input
            label="Fim"
            type="time"
            value={newBlock.end_time}
            onChange={(e) => setNewBlock({ ...newBlock, end_time: e.target.value })}
          />
        </div>
        <Button onClick={addBlockedTime}>
          <Plus className="w-4 h-4" /> Adicionar
        </Button>
      </Card>

      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-primary" />
          <h2 className="font-display text-xl">Bloquear Datas Específicas</h2>
        </div>
        <div className="flex justify-center">
          <DayPicker
            mode="single"
            locale={ptBR}
            selected={pickedDate}
            onSelect={setPickedDate}
            fromDate={new Date()}
          />
        </div>
        <Input
          label="Motivo (opcional)"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="Ex: Feriado"
        />
        <Button onClick={addBlockedDate}>
          <Plus className="w-4 h-4" /> Bloquear data
        </Button>
        <div className="space-y-2 pt-2 border-t border-secondary">
          {blockedDates.map((b) => (
            <div
              key={b.id}
              className="flex items-center justify-between bg-secondary/50 rounded-xl p-3"
            >
              <div className="text-sm">
                <p className="font-medium">
                  {formatDatePTBR(new Date(b.date + "T00:00:00"))}
                </p>
                {b.reason && <p className="text-accent/70 text-xs">{b.reason}</p>}
              </div>
              <button
                onClick={() => removeBlockedDate(b.id)}
                className="text-red-500 hover:text-red-700 p-1"
                aria-label="Remover"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
          {blockedDates.length === 0 && (
            <p className="text-accent/60 text-sm text-center py-2">
              Nenhuma data bloqueada
            </p>
          )}
        </div>
      </Card>
    </main>
  );
}
