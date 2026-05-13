import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const period = req.nextUrl.searchParams.get("period") ?? "month";
  const supabase = createServiceClient();

  const today = new Date();
  let fromDate: string;
  if (period === "today") {
    fromDate = today.toISOString().slice(0, 10);
  } else if (period === "week") {
    const d = new Date(today);
    d.setDate(d.getDate() - 6);
    fromDate = d.toISOString().slice(0, 10);
  } else {
    const d = new Date(today);
    d.setDate(1);
    fromDate = d.toISOString().slice(0, 10);
  }

  const { data: appointments, error } = await supabase
    .from("appointments")
    .select("*, clients(*), professionals(*)")
    .gte("date", fromDate)
    .eq("status", "confirmed")
    .order("date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const { data: allServices } = await supabase.from("services").select("name, price");
  const priceMap: Record<string, number> = {};
  (allServices ?? []).forEach((s: any) => { priceMap[s.name] = Number(s.price); });

  const appts = appointments ?? [];
  const totalRevenue = appts.reduce((sum: number, a: any) => sum + (priceMap[a.service] ?? 0), 0);

  const byService: Record<string, { count: number; revenue: number }> = {};
  appts.forEach((a: any) => {
    if (!byService[a.service]) byService[a.service] = { count: 0, revenue: 0 };
    byService[a.service].count++;
    byService[a.service].revenue += priceMap[a.service] ?? 0;
  });

  const byProfessional: Record<string, { name: string; count: number; revenue: number; commission: number; commission_rate: number }> = {};
  appts.forEach((a: any) => {
    if (!a.professionals) return;
    const pid = a.professional_id;
    if (!byProfessional[pid]) {
      byProfessional[pid] = {
        name: a.professionals.name,
        count: 0,
        revenue: 0,
        commission: 0,
        commission_rate: Number(a.professionals.commission_rate),
      };
    }
    const rev = priceMap[a.service] ?? 0;
    byProfessional[pid].count++;
    byProfessional[pid].revenue += rev;
    byProfessional[pid].commission += rev * (byProfessional[pid].commission_rate / 100);
  });

  const byPayment: Record<string, { count: number; revenue: number }> = {};
  appts.forEach((a: any) => {
    const method = a.payment_method;
    if (!byPayment[method]) byPayment[method] = { count: 0, revenue: 0 };
    byPayment[method].count++;
    byPayment[method].revenue += priceMap[a.service] ?? 0;
  });

  return NextResponse.json({
    totalRevenue,
    totalAppointments: appts.length,
    byService: Object.entries(byService).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.revenue - a.revenue),
    byProfessional: Object.values(byProfessional).sort((a, b) => b.revenue - a.revenue),
    byPayment: Object.entries(byPayment).map(([method, v]) => ({ method, ...v })),
    period,
    fromDate,
  });
}
