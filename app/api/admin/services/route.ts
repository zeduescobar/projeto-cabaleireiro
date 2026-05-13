import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin-auth";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("services")
    .select("*")
    .order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ services: data });
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await req.json();
  const { name, description, price, duration_minutes, icon_name } = body;
  if (!name || !price) return NextResponse.json({ error: "Dados incompletos" }, { status: 400 });
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("services")
    .insert({ name, description, price: Number(price), duration_minutes: Number(duration_minutes) || 60, icon_name: icon_name || "Scissors" })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ service: data });
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  if (updates.price) updates.price = Number(updates.price);
  if (updates.duration_minutes) updates.duration_minutes = Number(updates.duration_minutes);
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("services")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ service: data });
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  const supabase = createServiceClient();
  const { error } = await supabase.from("services").update({ active: false }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
