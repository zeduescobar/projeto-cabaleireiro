import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const { identifier, verify_name } = await req.json();
  if (!identifier || !verify_name) {
    return NextResponse.json({ error: "Informe telefone/e-mail e nome" }, { status: 400 });
  }

  const supabase = createServiceClient();
  const isEmail = identifier.includes("@");

  const { data, error } = await supabase
    .from("clients")
    .select("id, name")
    .eq(isEmail ? "email" : "phone", identifier)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Conta não encontrada" }, { status: 404 });

  // Verify the name matches (case-insensitive, ignoring extra spaces)
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");
  if (norm(data.name) !== norm(verify_name)) {
    return NextResponse.json({ error: "Dados não conferem com nossa conta" }, { status: 401 });
  }

  return NextResponse.json({ client_id: data.id });
}
