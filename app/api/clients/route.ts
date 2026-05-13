import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const phone = req.nextUrl.searchParams.get("phone");
  if (!phone) return NextResponse.json({ error: "Telefone requerido" }, { status: 400 });
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("clients")
    .select("id, name, phone, email, created_at")
    .eq("phone", phone)
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ client: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, phone, email, password } = body;
  if (!name || !phone || !password) {
    return NextResponse.json({ error: "Dados incompletos" }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Senha deve ter ao menos 6 caracteres" }, { status: 400 });
  }
  const supabase = createServiceClient();

  const { data: existingPhone } = await supabase
    .from("clients")
    .select("id")
    .eq("phone", phone)
    .maybeSingle();
  if (existingPhone) {
    return NextResponse.json(
      { error: "Telefone já cadastrado, faça login" },
      { status: 409 }
    );
  }

  if (email) {
    const { data: existingEmail } = await supabase
      .from("clients")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    if (existingEmail) {
      return NextResponse.json(
        { error: "E-mail já cadastrado, faça login" },
        { status: 409 }
      );
    }
  }

  const password_hash = await bcrypt.hash(password, 10);
  const { data, error } = await supabase
    .from("clients")
    .insert({ name, phone, email: email || null, password_hash })
    .select("id, name, phone, email, created_at")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ client: data });
}
