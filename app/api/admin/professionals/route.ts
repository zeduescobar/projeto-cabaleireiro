import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin-auth";

export async function GET() {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("professionals")
    .select("*")
    .order("name");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ professionals: data });
}

export async function POST(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await req.json();
  const { name, phone, specialty, commission_rate } = body;
  if (!name) return NextResponse.json({ error: "Nome é obrigatório" }, { status: 400 });
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("professionals")
    .insert({ name, phone, specialty, commission_rate: Number(commission_rate) || 40 })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ professional: data });
}

export async function PUT(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const body = await req.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  if (updates.commission_rate) updates.commission_rate = Number(updates.commission_rate);
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("professionals")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ professional: data });
}

export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "ID requerido" }, { status: 400 });
  const supabase = createServiceClient();
  const { error } = await supabase.from("professionals").update({ active: false }).eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
