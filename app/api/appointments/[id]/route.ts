import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { isAdmin } from "@/lib/admin-auth";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const body = await req.json();
  const supabase = createServiceClient();

  // Allow clients to cancel their own appointments without admin auth
  const isClientCancel = body.client_cancel === true && body.client_id && body.status === "cancelled";

  if (!isAdmin(req) && !isClientCancel) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  }

  // For client cancellations, verify ownership first
  if (isClientCancel) {
    const { data: appt } = await supabase
      .from("appointments")
      .select("client_id, status")
      .eq("id", params.id)
      .single();

    if (!appt) return NextResponse.json({ error: "Agendamento não encontrado" }, { status: 404 });
    if (appt.client_id !== body.client_id) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
    }
    if (appt.status === "cancelled" || appt.status === "completed") {
      return NextResponse.json({ error: "Agendamento já finalizado" }, { status: 400 });
    }
  }

  const updatePayload = isClientCancel
    ? { status: "cancelled" }
    : body;

  const { data, error } = await supabase
    .from("appointments")
    .update(updatePayload)
    .eq("id", params.id)
    .select("*, clients(*), professionals(*)")
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ appointment: data });
}
