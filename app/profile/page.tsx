"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save, User, LogOut, History } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Card } from "@/components/ui/Card";
import { maskPhone, unmaskPhone } from "@/lib/utils";
import type { Client } from "@/lib/types";

export default function ProfilePage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [confirmPwd, setConfirmPwd] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("client");
    if (!stored) { router.replace("/"); return; }
    const c: Client = JSON.parse(stored);
    setClient(c);
    setName(c.name);
    setPhone(maskPhone(c.phone));
    setEmail(c.email ?? "");
  }, [router]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!client) return;

    const digits = unmaskPhone(phone);
    if (!name.trim()) return toast.error("Nome obrigatório");
    if (digits.length < 10) return toast.error("Telefone inválido");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error("E-mail inválido");
    }
    if (newPwd) {
      if (!currentPwd) return toast.error("Informe a senha atual");
      if (newPwd.length < 6) return toast.error("Nova senha deve ter ao menos 6 caracteres");
      if (newPwd !== confirmPwd) return toast.error("As senhas não coincidem");
    }

    setLoading(true);
    try {
      const body: Record<string, any> = {
        name: name.trim(),
        phone: digits,
        email: email.trim().toLowerCase() || "",
      };
      if (newPwd) {
        body.current_password = currentPwd;
        body.new_password = newPwd;
      }

      const res = await fetch(`/api/clients/${client.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao atualizar");
        return;
      }
      // Update localStorage
      localStorage.setItem("client", JSON.stringify(data.client));
      setClient(data.client);
      setCurrentPwd("");
      setNewPwd("");
      setConfirmPwd("");
      toast.success("Perfil atualizado com sucesso!");
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("client");
    ["service", "professional", "payment_method", "appointment"].forEach((k) =>
      localStorage.removeItem(k)
    );
    router.push("/");
  }

  if (!client) return null;

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" onClick={() => router.push("/services")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="font-display text-2xl">Meu Perfil</h1>
        </div>

        <div className="flex justify-center mb-6">
          <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center">
            <User className="w-10 h-10 text-primary" />
          </div>
        </div>

        <Card>
          <form onSubmit={handleSave} className="space-y-4">
            <h2 className="font-display text-lg">Informações pessoais</h2>
            <Input
              label="Nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Telefone"
              type="tel"
              inputMode="numeric"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
            />
            <Input
              label="E-mail (opcional)"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
            />

            <hr className="border-secondary" />
            <h2 className="font-display text-lg">Alterar senha</h2>
            <p className="text-xs text-accent/60">Deixe em branco para manter a senha atual</p>
            <PasswordInput
              label="Senha atual"
              value={currentPwd}
              onChange={(e) => setCurrentPwd(e.target.value)}
              autoComplete="current-password"
            />
            <PasswordInput
              label="Nova senha"
              value={newPwd}
              onChange={(e) => setNewPwd(e.target.value)}
              placeholder="Mínimo 6 caracteres"
              autoComplete="new-password"
            />
            <PasswordInput
              label="Confirmar nova senha"
              value={confirmPwd}
              onChange={(e) => setConfirmPwd(e.target.value)}
              autoComplete="new-password"
            />

            <Button fullWidth type="submit" disabled={loading}>
              <Save className="w-4 h-4" />
              {loading ? "Salvando..." : "Salvar alterações"}
            </Button>
          </form>
        </Card>

        <div className="mt-4 space-y-2">
          <Button fullWidth variant="outline" onClick={() => router.push("/history")}>
            <History className="w-4 h-4" />
            Meus agendamentos
          </Button>
          <Button fullWidth variant="ghost" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Sair da conta
          </Button>
        </div>
      </div>
    </main>
  );
}
