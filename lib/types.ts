export interface Client {
  id: string;
  name: string;
  phone: string;
  email?: string;
  created_at: string;
}

export interface Professional {
  id: string;
  name: string;
  phone?: string;
  specialty?: string;
  commission_rate: number;
  active: boolean;
  created_at: string;
}

export interface ServiceDB {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_minutes: number;
  icon_name: string;
  active: boolean;
  created_at: string;
}

export interface Appointment {
  id: string;
  client_id: string;
  service: string;
  payment_method: string;
  date: string;
  time: string;
  status: string;
  professional_id?: string;
  created_at: string;
  clients?: Client;
  professionals?: Professional;
}

export interface BlockedDate {
  id: string;
  date: string;
  reason?: string;
}

export interface BlockedTime {
  id: string;
  day_of_week: number | null;
  start_time: string;
  end_time: string;
  label?: string;
}

export interface Settings {
  open_time: string;
  close_time: string;
  slot_duration_minutes: string;
  salon_name: string;
}

export type PaymentMethod = "credit_card" | "pix" | "cash";

export const PAYMENT_METHODS: { id: PaymentMethod; name: string; iconName: string }[] = [
  { id: "credit_card", name: "Cartão de Crédito/Débito", iconName: "CreditCard" },
  { id: "pix", name: "Pix", iconName: "QrCode" },
  { id: "cash", name: "Dinheiro (à vista)", iconName: "Banknote" },
];

export const AVAILABLE_ICONS = [
  "Scissors","Flame","Sparkles","Wind","Sun","Palette",
  "Droplets","RefreshCw","Hand","Eye","Star","Heart",
  "Zap","Brush","Feather","Crown",
];
