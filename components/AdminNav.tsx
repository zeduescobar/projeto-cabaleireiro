"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Settings, Users, Scissors, DollarSign, LogOut, UserCheck } from "lucide-react";

const links = [
  { href: "/admin/dashboard", label: "Agenda", icon: LayoutDashboard },
  { href: "/admin/professionals", label: "Profissionais", icon: Users },
  { href: "/admin/services", label: "Serviços", icon: Scissors },
  { href: "/admin/clients", label: "Clientes", icon: UserCheck },
  { href: "/admin/financial", label: "Financeiro", icon: DollarSign },
  { href: "/admin/settings", label: "Ajustes", icon: Settings },
];

export function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  if (pathname === "/admin") return null;

  function handleLogout() {
    sessionStorage.removeItem("isAdmin");
    document.cookie = "admin_token=; path=/; max-age=0";
    router.push("/admin");
  }

  return (
    <nav className="bg-white border-b border-secondary shadow-soft px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-1 overflow-x-auto">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
              pathname === href
                ? "bg-primary text-white"
                : "text-accent hover:bg-secondary"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        ))}
      </div>
      <button
        onClick={handleLogout}
        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-accent/60 hover:text-accent hover:bg-secondary transition-colors ml-2 flex-shrink-0"
      >
        <LogOut className="w-4 h-4" />
        Sair
      </button>
    </nav>
  );
}
