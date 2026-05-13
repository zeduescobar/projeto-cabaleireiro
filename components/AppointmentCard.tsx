"use client";
import { useState } from "react";
import { Calendar, Clock, CreditCard, Phone, Scissors, User, CheckCircle2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Card } from "./ui/Card";
import { Badge } from "./ui/Badge";
import type { Appointment } from "@/lib/types";
import { parseISO } from "date-fns";
import { formatDatePTBR, getPaymentMethodName, maskPhone } from "@/lib/utils";

interface Props {
  appointment: Appointment;
  onStatusChange?: (id: string, status: string) => void;
}

export function AppointmentCard({ appointment, onStatusChange }: Props) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(appointment.status);

  const tone = status === "confirmed" ? "success" : status === "cancelled" ? "warning" : "neutral";
  const statusLabel = status === "confirmed" ? "Confirmado" : status === "cancelled" ? "Cancelado" : "Concluído";

  async function updateStatus(newStatus: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/appointments/${appointment.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setStatus(newStatus);
        onStatusChange?.(appointment.id, newStatus);
        toast.success(newStatus === "cancelled" ? "Agendamento cancelado" : "Agendamento concluído");
      } else {
        toast.error("Erro ao atualizar status");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="space-y-3">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="font-display text-lg flex items-center gap-2">
            <User className="w-4 h-4 text-primary" />
            {appointment.clients?.name ?? "Cliente"}
          </h3>
          {appointment.clients?.phone && (
            <p className="text-sm text-accent/70 flex items-center gap-1 mt-1">
              <Phone className="w-3.5 h-3.5" />
              {maskPhone(appointment.clients.phone)}
            </p>
          )}
        </div>
        <Badge tone={tone}>{statusLabel}</Badge>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="flex items-center gap-2">
          <Scissors className="w-4 h-4 text-primary" />
          <span>{appointment.service}</span>
        </div>
        <div className="flex items-center gap-2">
          <CreditCard className="w-4 h-4 text-primary" />
          <span>{getPaymentMethodName(appointment.payment_method)}</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-primary" />
          <span>{formatDatePTBR(parseISO(appointment.date))}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          <span>{appointment.time}</span>
        </div>
        {appointment.professionals && (
          <div className="flex items-center gap-2 col-span-2 text-accent/70">
            <User className="w-4 h-4 text-primary" />
            <span>{appointment.professionals.name}</span>
          </div>
        )}
      </div>

      {status === "confirmed" && (
        <div className="flex gap-2 pt-1 border-t border-secondary">
          <button
            onClick={() => updateStatus("completed")}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-green-600 hover:text-green-700 font-medium px-3 py-1.5 rounded-lg hover:bg-green-50 transition-colors disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            Concluir
          </button>
          <button
            onClick={() => updateStatus("cancelled")}
            disabled={loading}
            className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-3.5 h-3.5" />
            Cancelar
          </button>
        </div>
      )}
    </Card>
  );
}
