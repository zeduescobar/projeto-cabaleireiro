import type { ReactNode } from "react";
import { AdminNav } from "@/components/AdminNav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background">
      <AdminNav />
      <div className="max-w-4xl mx-auto px-4 py-6">{children}</div>
    </div>
  );
}
