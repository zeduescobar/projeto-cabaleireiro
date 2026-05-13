import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*, clients(*), professionals(*)")
    .order("date", { ascending: true })
    .order("time", { ascending: true });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ appointments: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { client_id, service, payment_method, date, time, professional_id, service_duration_minutes } = body;
  if (!client_id || !service || !payment_method || !date || !time) {
    return NextResponse.json({ error: "Dados incompletos" }, { status: 400 });
  }
  const duration = service_duration_minutes ?? 60;
  const supabase = createServiceClient();

  // Check for conflicts: any existing appointment on same date/professional
  // whose time range overlaps with [time, time + duration)
  const { data: existing } = await supabase
    .from("appointments")
    .select("time, service_duration_minutes")
    .eq("date", date)
    .neq("status", "cancelled")
    .eq("professional_id", professional_id ?? null);

  const newStart = timeToMin(time);
  const newEnd = newStart + duration;

  const conflict = (existing ?? []).some((a: any) => {
    const aStart = timeToMin(a.time);
    const aEnd = aStart + (a.service_duration_minutes ?? 60);
    return newStart < aEnd && newEnd > aStart;
  });

  if (conflict) {
    return NextResponse.json(
      { error: "Este horário acabou de ser reservado" },
      { status: 409 }
    );
  }

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      client_id,
      service,
      payment_method,
      date,
      time,
      professional_id: professional_id || null,
      service_duration_minutes: duration,
    })
    .select("*, professionals(*)")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ appointment: data });
}
