import "server-only";
import { db } from "./db";
import { getSettings } from "./data";
import { luxDateString, luxToDate } from "./time";

// A pending booking (client sent to the payment page) holds its slot for this long.
export const PENDING_HOLD_MINUTES = 30;

type Interval = { start: number; end: number }; // epoch ms

function overlaps(a: Interval, b: Interval) {
  return a.start < b.end && b.start < a.end;
}

/** Busy intervals between two instants: confirmed bookings, recent pending ones, and time off. */
async function busyIntervals(from: Date, to: Date, ignoreBookingId?: string): Promise<Interval[]> {
  const holdSince = new Date(Date.now() - PENDING_HOLD_MINUTES * 60000).toISOString();
  const [{ data: bookings, error: e1 }, { data: off, error: e2 }] = await Promise.all([
    db().from("bookings").select("id,starts_at,ends_at,status,created_at")
      .lt("starts_at", to.toISOString()).gt("ends_at", from.toISOString())
      .or(`status.in.(confirmed,completed),and(status.eq.pending,created_at.gt.${holdSince})`),
    db().from("time_off").select("starts_at,ends_at")
      .lt("starts_at", to.toISOString()).gt("ends_at", from.toISOString()),
  ]);
  if (e1) throw e1;
  if (e2) throw e2;
  return [
    ...(bookings ?? []).filter((b) => b.id !== ignoreBookingId),
    ...(off ?? []),
  ].map((r) => ({ start: new Date(r.starts_at).getTime(), end: new Date(r.ends_at).getTime() }));
}

/**
 * Free start times (ISO strings) on a Luxembourg date: the times Katerina added in
 * Availability, minus those already booked (or overlapping a booking), too soon or too far ahead.
 */
export async function freeSlots(date: string, durationMinutes: number): Promise<string[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return [];
  const settings = await getSettings();
  const now = Date.now();
  const earliest = now + settings.min_notice_hours * 3600000;
  const lastDate = luxDateString(new Date(now + settings.max_days_ahead * 86400000));
  if (date > lastDate) return [];

  const dayStart = luxToDate(date, 0);
  const dayEnd = luxToDate(date, 24 * 60);
  const { data: offered, error } = await db().from("available_slots").select("starts_at")
    .gte("starts_at", dayStart.toISOString()).lt("starts_at", dayEnd.toISOString()).order("starts_at");
  if (error) throw error;
  if (!offered?.length) return [];

  const busy = await busyIntervals(dayStart, new Date(dayEnd.getTime() + durationMinutes * 60000));
  const result: string[] = [];
  for (const o of offered) {
    const start = new Date(o.starts_at);
    const slot = { start: start.getTime(), end: start.getTime() + durationMinutes * 60000 };
    if (slot.start < earliest) continue;
    if (busy.some((b) => overlaps(b, slot))) continue;
    result.push(start.toISOString());
  }
  return result;
}

/** True if this exact start time is still offered. */
export async function isSlotFree(startIso: string, durationMinutes: number): Promise<boolean> {
  const date = luxDateString(new Date(startIso));
  const slots = await freeSlots(date, durationMinutes);
  return slots.includes(new Date(startIso).toISOString());
}
