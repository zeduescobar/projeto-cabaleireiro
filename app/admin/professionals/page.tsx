"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, User, Phone, Star, Percent, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { Professional } from "@/lib/types";

export default function ProfessionalsPage() {
  const router = useRouter();
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [form, setForm] = useState({ name: "", phone: "", specialty: "", commission_rate: "40" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Professional>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") { router.replace("/admin"); return; }
    load();
  }, [router]);

  async function load() {
    const d = await fetch("/api/admin/professionals").then((r) => r.json());
    setProfessionals(d.professionals ?? []);
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error("Nome obrigatório");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/professionals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, commission_rate: Number(form.commission_rate) }),
      });
      if (res.ok) {
        toast.success("Profissional adicionada");
        setForm({ name: "", phone: "", specialty: "", commission_rate: "40" });
        load();
      } else {
        const d = await res.json();
        toast.error(d.error ?? "Erro ao adicionar");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveEdit(id: string) {
    const res = await fetch("/api/admin/professionals", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editForm }),
    });
    if (res.ok) {
      toast.success("Profissional atualizada");
      setEditingId(null);
      load();
    } else toast.error("Erro ao salvar");
  }

  async function handleRemove(id: string) {
    await fetch(`/api/admin/professionals?id=${id}`, { method: "DELETE" });
    toast.success("Profissional removida");
    load();
  }

  function startEdit(p: Professional) {
    setEditingId(p.id);
    setEditForm({ name: p.name, phone: p.phone, specialty: p.specialty, commission_rate: p.commission_rate });
  }

  const active = professionals.filter((p) => p.active);

  return (
    <>
      <h1 className="font-display text-3xl mb-6">Profissionais</h1>

      <div className="space-y-3 mb-6">
        {active.map((p) => (
          <Card key={p.id} className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
              <User className="w-6 h-6 text-primary" />
            </div>
            {editingId === p.id ? (
              <div className="flex-1 grid grid-cols-2 gap-2">
                <Input placeholder="Nome" value={String(editForm.name ?? "")} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                <Input placeholder="Especialidade" value={String(editForm.specialty ?? "")} onChange={(e) => setEditForm({ ...editForm, specialty: e.target.value })} />
                <Input placeholder="Telefone" value={String(editForm.phone ?? "")} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                <Input type="number" placeholder="Comissão %" value={String(editForm.commission_rate ?? "")} onChange={(e) => setEditForm({ ...editForm, commission_rate: Number(e.target.value) })} />
              </div>
            ) : (
              <div className="flex-1">
                <p className="font-medium">{p.name}</p>
                <div className="flex gap-3 text-sm text-accent/70 mt-0.5 flex-wrap">
                  {p.specialty && <span className="flex items-center gap-1"><Star className="w-3.5 h-3.5" />{p.specialty}</span>}
                  {p.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{p.phone}</span>}
                  <span className="flex items-center gap-1"><Percent className="w-3.5 h-3.5" />{p.commission_rate}% comissão</span>
                </div>
              </div>
            )}
            <div className="flex gap-1 flex-shrink-0">
              {editingId === p.id ? (
                <>
                  <button onClick={() => handleSaveEdit(p.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"><Check className="w-4 h-4" /></button>
                  <button onClick={() => setEditingId(null)} className="p-1.5 text-accent/50 hover:bg-secondary rounded-lg"><X className="w-4 h-4" /></button>
                </>
              ) : (
                <>
                  <button onClick={() => startEdit(p)} className="p-1.5 text-accent/50 hover:text-accent hover:bg-secondary rounded-lg"><Pencil className="w-4 h-4" /></button>
                  <button onClick={() => handleRemove(p.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                </>
              )}
            </div>
          </Card>
        ))}
        {active.length === 0 && <p className="text-center text-accent/60 py-6">Nenhuma profissional cadastrada</p>}
      </div>

      <Card>
        <h2 className="font-display text-xl mb-4">Adicionar profissional</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Input label="Nome completo" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nome da profissional" />
          </div>
          <Input label="Especialidade" value={form.specialty} onChange={(e) => setForm({ ...form, specialty: e.target.value })} placeholder="Ex: Cabelos, Unhas..." />
          <Input label="Telefone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(00) 00000-0000" />
          <div className="col-span-2">
            <Input label="Comissão (%)" type="number" min="0" max="100" value={form.commission_rate} onChange={(e) => setForm({ ...form, commission_rate: e.target.value })} />
          </div>
          <div className="col-span-2">
            <Button fullWidth type="submit" disabled={loading}>
              <Plus className="w-4 h-4" />
              {loading ? "Adicionando..." : "Adicionar"}
            </Button>
          </div>
        </form>
      </Card>
    </>
  );
}
