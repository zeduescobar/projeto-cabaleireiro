"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Card } from "@/components/ui/Card";
import { maskPhone, unmaskPhone } from "@/lib/utils";

type Step = "identify" | "reset" | "done";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("identify");
  const [identifier, setIdentifier] = useState("");
  const [verifyName, setVerifyName] = useState("");
  const [clientId, setClientId] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  function handleIdentifierChange(value: string) {
    if (/[a-zA-Z@]/.test(value)) {
      setIdentifier(value);
    } else {
      setIdentifier(maskPhone(value));
    }
  }

  async function handleFind(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim()) return toast.error("Informe seu telefone ou e-mail");
    if (!verifyName.trim()) return toast.error("Informe seu nome completo");

    const isEmail = identifier.includes("@");
    const finalIdentifier = isEmail
      ? identifier.trim().toLowerCase()
      : unmaskPhone(identifier);

    setLoading(true);
    try {
      const res = await fetch("/api/clients/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: finalIdentifier, verify_name: verifyName }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Conta não encontrada");
        return;
      }
      setClientId(data.client_id);
      setStep("reset");
    } finally {
      setLoading(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) return toast.error("Senha deve ter ao menos 6 caracteres");
    if (newPassword !== confirmPassword) return toast.error("As senhas não coincidem");

    setLoading(true);
    try {
      const res = await fetch(`/api/clients/${clientId}/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao redefinir senha");
        return;
      }
      setStep("done");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <Button variant="ghost" onClick={() => router.push("/")}>
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <h1 className="font-display text-2xl">Esqueci minha senha</h1>
        </div>

        {step === "identify" && (
          <Card>
            <form onSubmit={handleFind} className="space-y-4">
              <div className="text-center mb-2">
                <KeyRound className="w-10 h-10 text-primary mx-auto mb-2" />
                <p className="text-accent/70 text-sm">
                  Informe seu telefone ou e-mail para redefinir sua senha
                </p>
              </div>
              <Input
                label="Telefone ou e-mail"
                type="text"
                placeholder="(00) 00000-0000 ou voce@exemplo.com"
                value={identifier}
                onChange={(e) => handleIdentifierChange(e.target.value)}
              />
              <Input
                label="Nome completo (para confirmar identidade)"
                type="text"
                placeholder="Como cadastrado"
                value={verifyName}
                onChange={(e) => setVerifyName(e.target.value)}
              />
              <Button fullWidth type="submit" disabled={loading}>
                {loading ? "Buscando..." : "Continuar"}
              </Button>
              <Button type="button" variant="ghost" fullWidth onClick={() => router.push("/")}>
                Voltar para o login
              </Button>
            </form>
          </Card>
        )}

        {step === "reset" && (
          <Card>
            <form onSubmit={handleReset} className="space-y-4">
              <div className="text-center mb-2">
                <ShieldCheck className="w-10 h-10 text-primary mx-auto mb-2" />
                <p className="text-sm text-accent/70">
                  Conta encontrada! Defina sua nova senha.
                </p>
              </div>
              <PasswordInput
                label="Nova senha"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                autoComplete="new-password"
              />
              <PasswordInput
                label="Confirmar nova senha"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
              />
              <Button fullWidth type="submit" disabled={loading}>
                {loading ? "Salvando..." : "Redefinir senha"}
              </Button>
            </form>
          </Card>
        )}

        {step === "done" && (
          <Card className="text-center space-y-4">
            <ShieldCheck className="w-16 h-16 text-green-600 mx-auto" />
            <h2 className="font-display text-2xl">Senha redefinida!</h2>
            <p className="text-accent/70">
              Sua senha foi atualizada com sucesso. Faça login com a nova senha.
            </p>
            <Button fullWidth onClick={() => router.push("/")}>
              Ir para o login
            </Button>
          </Card>
        )}
      </div>
    </main>
  );
}
