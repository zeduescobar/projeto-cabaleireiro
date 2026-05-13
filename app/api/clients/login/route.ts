import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const { identifier, password } = await req.json();
  if (!identifier || !password) {
    return NextResponse.json({ error: "Preencha todos os campos" }, { status: 400 });
  }
  const supabase = createServiceClient();

  const isEmail = identifier.includes("@");
  const query = supabase.from("clients").select("*");
  const { data, error } = isEmail
    ? await query.eq("email", identifier.toLowerCase()).maybeSingle()
    : await query.eq("phone", identifier).maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) {
    return NextResponse.json({ error: "Cadastro não encontrado" }, { status: 404 });
  }

  const ok = await bcrypt.compare(password, data.password_hash ?? "");
  if (!ok) {
    return NextResponse.json({ error: "Senha incorreta" }, { status: 401 });
  }

  const { password_hash, ...client } = data;
  return NextResponse.json({ client });
}
