import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(req: NextRequest) {
  const client_id = req.nextUrl.searchParams.get("client_id");
  if (!client_id) return NextResponse.json({ error: "client_id requerido" }, { status: 400 });
  const supabase = createServiceClient();
  const { data, error } = await supabase
    .from("appointments")
    .select("*, professionals(*)")
    .eq("client_id", client_id)
    .order("date", { ascending: false })
    .order("time", { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ appointments: data });
}
