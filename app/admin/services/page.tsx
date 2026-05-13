"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Sparkles, Pencil, Check, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { SERVICE_ICONS } from "@/lib/icons";
import { AVAILABLE_ICONS, type ServiceDB } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

export default function ServicesAdminPage() {
  const router = useRouter();
  const [services, setServices] = useState<ServiceDB[]>([]);
  const [form, setForm] = useState({ name: "", description: "", price: "", duration_minutes: "60", icon_name: "Scissors" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<ServiceDB>>({});

  useEffect(() => {
    if (sessionStorage.getItem("isAdmin") !== "true") { router.replace("/admin"); return; }
    load();
  }, [router]);

  async function load() {
    const d = await fetch("/api/admin/services").then((r) => r.json());
    setServices((d.services ?? []).filter((s: ServiceDB) => s.active));
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name || !form.price) return toast.error("Nome e preço são obrigatórios");
    const res = await fetch("/api/admin/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      toast.success("Serviço adicionado");
      setForm({ name: "", description: "", price: "", duration_minutes: "60", icon_name: "Scissors" });
      load();
    } else toast.error("Erro ao adicionar");
  }

  async function handleSaveEdit(id: string) {
    const res = await fetch("/api/admin/services", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, ...editForm }),
    });
    if (res.ok) {
      toast.success("Serviço atualizado");
      setEditingId(null);
      load();
    } else toast.error("Erro ao salvar");
  }

  async function handleRemove(id: string) {
    await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
    toast.success("Serviço removido");
    load();
  }

  function startEdit(s: ServiceDB) {
    setEditingId(s.id);
    setEditForm({ name: s.name, description: s.description, price: s.price, duration_minutes: s.duration_minutes, icon_name: s.icon_name });
  }

  return (
    <>
      <h1 className="font-display text-3xl mb-6">Serviços</h1>

      <div className="space-y-3 mb-6">
        {services.map((s) => {
          const Icon = SERVICE_ICONS[s.icon_name] ?? Sparkles;
          const isEditing = editingId === s.id;
          const EditIcon = SERVICE_ICONS[String(editForm.icon_name ?? s.icon_name)] ?? Sparkles;
          return (
            <Card key={s.id} className="flex items-start gap-4">
              <div className="rounded-2xl bg-secondary p-3 flex-shrink-0">
                {isEditing ? <EditIcon className="w-6 h-6 text-primary" /> : <Icon className="w-6 h-6 text-primary" />}
              </div>
              {isEditing ? (
                <div className="flex-1 grid grid-cols-2 gap-2">
                  <Input placeholder="Nome" value={String(editForm.name ?? "")} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  <Input type="number" placeholder="Preço" value={String(editForm.price ?? "")} onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })} />
                  <Input type="number" placeholder="Duração (min)" value={String(editForm.duration_minutes ?? "")} onChange={(e) => setEditForm({ ...editForm, duration_minutes: Number(e.target.value) })} />
                  <div>
                    <p className="text-xs text-accent mb-1">Ícone</p>
                    <div className="flex flex-wrap gap-1">
                      {AVAILABLE_ICONS.map((name) => {
                        const Ic = SERVICE_ICONS[name] ?? Sparkles;
                        return (
                          <button key={name} type="button" onClick={() => setEditForm({ ...editForm, icon_name: name })}
                            className={`p-1.5 rounded-lg transition-colors ${editForm.icon_name === name ? "bg-primary text-white" : "bg-secondary text-accent hover:bg-primary/20"}`}>
                            <Ic className="w-4 h-4" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="col-span-2">
                    <Input placeholder="Descrição (opcional)" value={String(editForm.description ?? "")} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} />
                  </div>
                </div>
              ) : (
                <div className="flex-1">
                  <p className="font-medium">{s.name}</p>
                  {s.description && <p className="text-xs text-accent/60 mt-0.5">{s.description}</p>}
                  <div className="flex gap-3 text-sm text-accent mt-1">
                    <span>{formatPrice(s.price)}</span>
                    <span className="text-accent/50">{s.duration_minutes} min</span>
                  </div>
                </div>
              )}
              <div className="flex gap-1 flex-shrink-0">
                {isEditing ? (
                  <>
                    <button onClick={() => handleSaveEdit(s.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg"><Check className="w-4 h-4" /></button>
                    <button onClick={() => setEditingId(null)} className="p-1.5 text-accent/50 hover:bg-secondary rounded-lg"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <button onClick={() => startEdit(s)} className="p-1.5 text-accent/50 hover:text-accent hover:bg-secondary rounded-lg"><Pencil className="w-4 h-4" /></button>
                    <button onClick={() => handleRemove(s.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </>
                )}
              </div>
            </Card>
          );
        })}
        {services.length === 0 && <p className="text-center text-accent/60 py-6">Nenhum serviço cadastrado</p>}
      </div>

      <Card>
        <h2 className="font-display text-xl mb-4">Adicionar serviço</h2>
        <form onSubmit={handleAdd} className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <Input label="Nome" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Escova progressiva" />
          </div>
          <div className="col-span-2">
            <Input label="Descrição (opcional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Breve descrição" />
          </div>
          <Input label="Preço (R$)" type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0,00" />
          <Input label="Duração (min)" type="number" min="15" step="15" value={form.duration_minutes} onChange={(e) => setForm({ ...form, duration_minutes: e.target.value })} />
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-2 text-accent">Ícone</label>
            <div className="flex flex-wrap gap-2">
              {AVAILABLE_ICONS.map((name) => {
                const Icon = SERVICE_ICONS[name] ?? Sparkles;
                return (
                  <button key={name} type="button" onClick={() => setForm({ ...form, icon_name: name })}
                    className={`p-2 rounded-xl transition-colors ${form.icon_name === name ? "bg-primary text-white" : "bg-secondary text-accent hover:bg-primary/20"}`}>
                    <Icon className="w-5 h-5" />
                  </button>
                );
              })}
            </div>
          </div>
          <div className="col-span-2">
            <Button fullWidth type="submit"><Plus className="w-4 h-4" />Adicionar serviço</Button>
          </div>
        </form>
      </Card>
    </>
  );
}
