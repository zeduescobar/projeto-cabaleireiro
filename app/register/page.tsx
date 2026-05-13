"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Card } from "@/components/ui/Card";
import { ProgressIndicator } from "@/components/ProgressIndicator";
import { maskPhone, unmaskPhone } from "@/lib/utils";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const digits = unmaskPhone(phone);
    if (!name.trim()) return toast.error("Informe o nome completo");
    if (digits.length < 10) return toast.error("Telefone inválido");
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return toast.error("E-mail inválido");
    }
    if (password.length < 6) return toast.error("Senha deve ter ao menos 6 caracteres");
    if (password !== confirmPassword) return toast.error("As senhas não coincidem");

    setLoading(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: digits,
          email: email.trim().toLowerCase() || undefined,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao cadastrar");
        return;
      }
      toast.success("Cadastro realizado! Faça login para continuar.");
      router.push("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center px-4 py-10">
      <div className="w-full max-w-md">
        <ProgressIndicator current={1} total={5} />
        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            <h1 className="font-display text-2xl text-center">Criar cadastro</h1>
            <Input
              label="Nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Como devemos te chamar?"
            />
            <Input
              label="Telefone"
              type="tel"
              inputMode="numeric"
              placeholder="(00) 00000-0000"
              value={phone}
              onChange={(e) => setPhone(maskPhone(e.target.value))}
            />
            <Input
              label="E-mail (opcional)"
              type="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <PasswordInput
              label="Senha"
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />
            <PasswordInput
              label="Confirmar senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
            <Button fullWidth type="submit" disabled={loading}>
              <UserPlus className="w-5 h-5" />
              {loading ? "Cadastrando..." : "Cadastrar"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              fullWidth
              onClick={() => router.push("/")}
            >
              <ArrowLeft className="w-4 h-4" /> Voltar
            </Button>
          </form>
        </Card>
      </div>
    </main>
  );
}
