import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { BlockedTime } from "./types";

export function generateTimeSlots(
  start: string,
  end: string,
  intervalMinutes: number
): string[] {
  const slots: string[] = [];
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  let cur = sh * 60 + sm;
  const endMin = eh * 60 + em;
  while (cur + intervalMinutes <= endMin) {
    const h = Math.floor(cur / 60);
    const m = cur % 60;
    slots.push(`${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`);
    cur += intervalMinutes;
  }
  return slots;
}

export function isBlockedWeekday(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 1;
}

export function formatDatePTBR(date: Date): string {
  return format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
}

function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export function filterBlockedTimes(
  slots: string[],
  blockedTimes: BlockedTime[],
  dayOfWeek: number
): string[] {
  const applicable = blockedTimes.filter(
    (b) => b.day_of_week === null || b.day_of_week === dayOfWeek
  );
  return slots.filter((slot) => {
    const t = timeToMin(slot);
    return !applicable.some(
      (b) => t >= timeToMin(b.start_time) && t < timeToMin(b.end_time)
    );
  });
}

export function maskPhone(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function unmaskPhone(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatPrice(value: number): string {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function getPaymentMethodName(method: string): string {
  const map: Record<string, string> = {
    credit_card: "Cartão de Crédito/Débito",
    pix: "Pix",
    cash: "Dinheiro (à vista)",
  };
  return map[method] ?? method;
}
