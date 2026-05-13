import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { filterBlockedTimes, generateTimeSlots, isBlockedWeekday } from "@/lib/utils";

function timeToMin(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

export async function GET(req: NextRequest) {
  const dateStr = req.nextUrl.searchParams.get("date");
  const professionalId = req.nextUrl.searchParams.get("professional_id");
  // duration of the NEW service the client wants to book
  const newDuration = parseInt(req.nextUrl.searchParams.get("duration") ?? "60", 10);

  if (!dateStr) return NextResponse.json({ error: "Data requerida" }, { status: 400 });

  const date = new Date(dateStr + "T00:00:00");
  if (isBlockedWeekday(date)) return NextResponse.json({ slots: [] });

  const supabase = createServiceClient();

  const { data: blockedDate } = await supabase
    .from("blocked_dates")
    .select("id")
    .eq("date", dateStr)
    .maybeSingle();
  if (blockedDate) return NextResponse.json({ slots: [] });

  const { data: settingsRows } = await supabase.from("settings").select("*");
  const settings = Object.fromEntries((settingsRows ?? []).map((r: any) => [r.key, r.value]));
  const open = settings.open_time ?? "09:00";
  const close = settings.close_time ?? "19:00";
  const interval = parseInt(settings.slot_duration_minutes ?? "60", 10);

  let slots = generateTimeSlots(open, close, interval);

  const { data: blockedTimes } = await supabase.from("blocked_times").select("*");
  slots = filterBlockedTimes(slots, blockedTimes ?? [], date.getDay());

  // Fetch appointments with their service duration
  const apptQuery = supabase
    .from("appointments")
    .select("time, service_duration_minutes")
    .eq("date", dateStr)
    .neq("status", "cancelled");

  let takenRanges: Array<{ start: number; end: number }> = [];

  if (professionalId) {
    const { data: profAppts } = await apptQuery.eq("professional_id", professionalId);
    takenRanges = (profAppts ?? []).map((a: any) => ({
      start: timeToMin(a.time),
      end: timeToMin(a.time) + (a.service_duration_minutes ?? interval),
    }));
  } else {
    const { data: appts } = await apptQuery;
    takenRanges = (appts ?? [])
      .filter((a: any) => !a.professional_id)
      .map((a: any) => ({
        start: timeToMin(a.time),
        end: timeToMin(a.time) + (a.service_duration_minutes ?? interval),
      }));
  }

  // A slot S is available only if:
  // 1. No existing appointment overlaps with [S, S + newDuration)
  // 2. All slots that the new appointment would occupy are not taken
  slots = slots.filter((slot) => {
    const slotStart = timeToMin(slot);
    const slotEnd = slotStart + newDuration;

    // Check if this new booking range conflicts with any existing booking
    return !takenRanges.some(
      (taken) => slotStart < taken.end && slotEnd > taken.start
    );
  });

  return NextResponse.json({ slots });
}
