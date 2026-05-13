"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Sparkles, UserPlus, LogIn, Lock, AtSign, Phone, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PasswordInput } from "@/components/ui/PasswordInput";
import { Card } from "@/components/ui/Card";
import { maskPhone, unmaskPhone } from "@/lib/utils";

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<"choose" | "login">("choose");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [salonName, setSalonName] = useState("Studio Bella Pri");
  const [salonPhone, setSalonPhone] = useState("");
  const [salonEmail, setSalonEmail] = useState("");
  const [salonAddress, setSalonAddress] = useState("");

  useEffect(() => {
    // Restore session from localStorage
    const stored = localStorage.getItem("client");
    if (stored) {
      router.replace("/services");
      return;
    }
    // Fetch salon info dynamically
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings?.salon_name) setSalonName(d.settings.salon_name);
        if (d.settings?.salon_phone) setSalonPhone(d.settings.salon_phone);
        if (d.settings?.salon_email) setSalonEmail(d.settings.salon_email);
        if (d.settings?.salon_address) setSalonAddress(d.settings.salon_address);
      })
      .catch(() => {});
  }, [router]);

  function handleIdentifierChange(value: string) {
    if (/[a-zA-Z@]/.test(value)) {
      setIdentifier(value);
    } else {
      setIdentifier(maskPhone(value));
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!identifier.trim()) return toast.error("Digite seu telefone ou e-mail");
    if (!password) return toast.error("Digite sua senha");

    const isEmail = identifier.includes("@");
    const finalIdentifier = isEmail
      ? identifier.trim().toLowerCase()
      : unmaskPhone(identifier);

    if (!isEmail && finalIdentifier.length < 10) {
      return toast.error("Telefone inválido");
    }

    setLoading(true);
    try {
      const res = await fetch("/api/clients/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: finalIdentifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Erro ao entrar");
        return;
      }
      localStorage.setItem("client", JSON.stringify(data.client));
      router.push("/services");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h1 className="font-display text-4xl text-foreground">{salonName}</h1>
            <p className="text-accent/70 mt-2">Sua beleza começa aqui</p>
          </div>

          {mode === "choose" ? (
            <Card className="space-y-4">
              <h2 className="font-display text-xl text-center">
                Você é nova por aqui ou já tem cadastro?
              </h2>
              <Button fullWidth onClick={() => router.push("/register")}>
                <UserPlus className="w-5 h-5" />
                Primeira vez
              </Button>
              <Button fullWidth variant="outline" onClick={() => setMode("login")}>
                <LogIn className="w-5 h-5" />
                Já tenho cadastro
              </Button>
            </Card>
          ) : (
            <Card>
              <form onSubmit={handleLogin} className="space-y-4">
                <h2 className="font-display text-xl text-center">Bem-vinda de volta</h2>
                <Input
                  label="Telefone ou e-mail"
                  type="text"
                  placeholder="(00) 00000-0000 ou voce@exemplo.com"
                  value={identifier}
                  onChange={(e) => handleIdentifierChange(e.target.value)}
                  autoComplete="username"
                />
                <PasswordInput
                  label="Senha"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                />
                <Button fullWidth type="submit" disabled={loading}>
                  <AtSign className="w-5 h-5" />
                  {loading ? "Entrando..." : "Entrar"}
                </Button>
                <div className="flex justify-between items-center">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => { setMode("choose"); setIdentifier(""); setPassword(""); }}
                  >
                    Voltar
                  </Button>
                  <Link
                    href="/forgot-password"
                    className="text-sm text-primary hover:underline"
                  >
                    Esqueci minha senha
                  </Link>
                </div>
              </form>
            </Card>
          )}

          <div className="text-center mt-8">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1 text-xs text-accent/50 hover:text-accent"
            >
              <Lock className="w-3 h-3" />
              Acesso profissional
            </Link>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-secondary px-4 py-6">
        <div className="max-w-md mx-auto text-center space-y-2">
          <p className="font-display text-lg text-foreground">{salonName}</p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 text-sm text-accent/70">
            {salonPhone && (
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" />
                {salonPhone}
              </span>
            )}
            {salonEmail && (
              <span className="flex items-center gap-1">
                <Mail className="w-3.5 h-3.5" />
                {salonEmail}
              </span>
            )}
            {salonAddress && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {salonAddress}
              </span>
            )}
          </div>
          <p className="text-xs text-accent/40 mt-2">© {new Date().getFullYear()} {salonName}</p>
        </div>
      </footer>
    </main>
  );
}
