import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin-auth";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase.from("settings").select("*");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const settings = Object.fromEntries((data ?? []).map((r: any) => [r.key, r.value]));
  return NextResponse.json({ settings });
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const updates = await req.json();
  const supabase = createServiceClient();
  const rows = Object.entries(updates).map(([key, value]) => ({
    key,
    value: String(value),
  }));
  const { error } = await supabase.from("settings").upsert(rows, { onConflict: "key" });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
