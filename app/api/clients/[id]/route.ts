import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, phone, email, created_at")
    .eq("id", params.id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ client: data });
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const { name, phone, email, current_password, new_password } = body;
  const supabase = createServiceClient();

  // Fetch current client to verify password if changing it
  const { data: client } = await supabase
    .from("clients")
    .select("id, phone, email, password_hash")
    .eq("id", params.id)
    .single();

  if (!client) return NextResponse.json({ error: "Cliente não encontrado" }, { status: 404 });

  const updates: Record<string, any> = {};
  if (name) updates.name = name.trim();
  if (phone) {
    // Check phone uniqueness
    const { data: existing } = await supabase
      .from("clients")
      .select("id")
      .eq("phone", phone)
      .neq("id", params.id)
      .maybeSingle();
    if (existing) return NextResponse.json({ error: "Telefone já cadastrado por outro cliente" }, { status: 409 });
    updates.phone = phone;
  }
  if (email !== undefined) {
    if (email) {
      const { data: existing } = await supabase
        .from("clients")
        .select("id")
        .eq("email", email)
        .neq("id", params.id)
        .maybeSingle();
      if (existing) return NextResponse.json({ error: "E-mail já cadastrado por outro cliente" }, { status: 409 });
      updates.email = email.toLowerCase();
    } else {
      updates.email = null;
    }
  }

  // Handle password change
  if (new_password) {
    if (!current_password) {
      return NextResponse.json({ error: "Informe a senha atual para alterá-la" }, { status: 400 });
    }
    const valid = await bcrypt.compare(current_password, client.password_hash);
    if (!valid) return NextResponse.json({ error: "Senha atual incorreta" }, { status: 401 });
    if (new_password.length < 6) {
      return NextResponse.json({ error: "Nova senha deve ter ao menos 6 caracteres" }, { status: 400 });
    }
    updates.password_hash = await bcrypt.hash(new_password, 10);
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "Nenhum campo para atualizar" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("clients")
    .update(updates)
    .eq("id", params.id)
    .select("id, name, phone, email, created_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ client: data });
}
