"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Card } from "@/components/ui/Card";

export default function AdminLogin() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        toast.error("Senha incorreta");
        return;
      }
      sessionStorage.setItem("isAdmin", "true");
      router.push("/admin/dashboard");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <Card>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="text-center">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-secondary mb-3">
                <Lock className="w-7 h-7 text-primary" />
              </div>
              <h1 className="font-display text-2xl">Painel Profissional</h1>
            </div>
            <PasswordInput
              label="Senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoFocus
            />
            <Button fullWidth type="submit" disabled={loading}>
              <LogIn className="w-5 h-5" />
              {loading ? "Entrando..." : "Entrar"}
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
