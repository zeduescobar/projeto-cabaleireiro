"use client";
import { Clock } from "lucide-react";

interface Props {
  slots: string[];
  selected?: string;
  onSelect: (slot: string) => void;
}

export function TimeSlotPicker({ slots, selected, onSelect }: Props) {
  if (slots.length === 0) {
    return (
      <p className="text-center text-accent/70 py-4">
        Nenhum horário disponível para esta data.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
      {slots.map((slot) => (
        <button
          key={slot}
          onClick={() => onSelect(slot)}
          className={`flex items-center justify-center gap-1 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
            selected === slot
              ? "bg-primary text-white"
              : "bg-secondary text-accent hover:bg-primary/20"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          {slot}
        </button>
      ))}
    </div>
  );
}
