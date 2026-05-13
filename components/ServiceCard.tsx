"use client";
import { Sparkles } from "lucide-react";
import { ServiceDB as Service } from "@/lib/types";
import { formatPrice } from "@/lib/utils";
import { SERVICE_ICONS } from "@/lib/icons";

interface Props {
  service: Service;
  onClick: () => void;
  selected?: boolean;
}

export function ServiceCard({ service, onClick, selected }: Props) {
  const Icon = SERVICE_ICONS[service.icon_name] ?? Sparkles;
  return (
    <button
      onClick={onClick}
      className={`group flex flex-col items-center gap-3 rounded-3xl bg-white p-6 shadow-soft hover:shadow-md transition-all hover:-translate-y-0.5 ${
        selected ? "ring-2 ring-primary" : ""
      }`}
    >
      <div className="rounded-2xl bg-secondary p-4 group-hover:bg-primary/10 transition-colors">
        <Icon className="w-8 h-8 text-primary" />
      </div>
      <div className="text-center">
        <p className="font-display text-lg text-foreground">{service.name}</p>
        <p className="text-sm text-accent font-medium">{formatPrice(service.price)}</p>
      </div>
    </button>
  );
}
