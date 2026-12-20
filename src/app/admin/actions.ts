"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkPassword, endSession, requireAdmin, startSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { cancelBooking } from "@/lib/bookings";
import { getSettings } from "@/lib/data";
import { sendEmail } from "@/lib/email";
import { requestReview } from "@/lib/reviews";
import { vatIncluded } from "@/lib/money";

const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const cents = (v: string) => Math.round(parseFloat(v.replace(",", ".")) * 100);
const fail = (e: unknown) => { if (e) throw new Error(typeof e === "object" && e && "message" in e ? String(e.message) : String(e)); };

/** Refreshes the public pages after a content change. */
function refreshSite() {
  revalidatePath("/", "layout");
}

// ---- Session ----

export async function login(_: unknown, form: FormData): Promise<{ error?: string }> {
  // Slows down password guessing
  await new Promise((r) => setTimeout(r, 600));
  if (!checkPassword(s(form, "password"))) return { error: "Wrong password." };
  await startSession();
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

// ---- Bookings ----

export async function cancelBookingAction(form: FormData) {
  await requireAdmin();
  await cancelBooking(s(form, "id"), s(form, "refund") === "1", form.get("remove") !== "on");
  revalidatePath("/admin", "layout");
}

export async function completeBookingAction(form: FormData) {
  await requireAdmin();
  const { data, error } = await db().from("bookings").update({ status: "completed" })
    .eq("id", s(form, "id")).eq("status", "confirmed").select("id");
  fail(error);
  if (data?.length) await requestReview(data[0].id);
  revalidatePath("/admin", "layout");
}

// ---- Clients ----

export async function saveClient(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const row = {
    first_name: s(form, "first_name"), last_name: s(form, "last_name"), email: s(form, "email").toLowerCase(),
    phone: s(form, "phone"), language: s(form, "language") === "en" ? "en" : "fr", season: s(form, "season"), notes: s(form, "notes"),
  };
  if (id) fail((await db().from("clients").update(row).eq("id", id)).error);
  else {
    const { data, error } = await db().from("clients").insert(row).select("id").single();
    fail(error);
    redirect(`/admin/clients/${data!.id}`);
  }
  revalidatePath("/admin", "layout");
}

/** GDPR erasure: deletes a client who has no invoices (invoices must be kept 10 years). */
export async function deleteClient(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const { count } = await db().from("invoices").select("id", { count: "exact", head: true }).eq("client_id", id);
  if (count) {
    // Keep what the law requires on the invoice, erase the rest
    fail((await db().from("clients").update({ phone: "", notes: "", season: "" }).eq("id", id)).error);
  } else {
    fail((await db().from("bookings").delete().eq("client_id", id)).error);
    fail((await db().from("clients").delete().eq("id", id)).error);
  }
  redirect("/admin/clients");
}

/** Manual invoice, for a session paid in person (cash, bank transfer...). */
export async function createManualInvoice(form: FormData) {
  await requireAdmin();
  const clientId = s(form, "client_id");
  const subtotal = cents(s(form, "amount"));
  const discount = s(form, "discount") ? cents(s(form, "discount")) : 0;
  if (!(subtotal > 0) || discount < 0 || discount > subtotal) throw new Error("Invalid amount");
  const settings = await getSettings();
  const { data: number, error } = await db().rpc("next_invoice_number");
  fail(error);
  const total = subtotal - discount;
  const { data, error: e2 } = await db().from("invoices").insert({
    number, client_id: clientId, description: s(form, "description") || "Colour analysis",
    subtotal_cents: subtotal, discount_cents: discount, total_cents: total,
    vat_rate: settings.vat_rate, vat_cents: vatIncluded(total, settings.vat_rate), paid: s(form, "paid") === "1",
  }).select("id").single();
  fail(e2);
  redirect(`/admin/invoices/${data!.id}`);
}

export async function markInvoicePaid(form: FormData) {
  await requireAdmin();
  fail((await db().from("invoices").update({ paid: true }).eq("id", s(form, "id"))).error);
  revalidatePath("/admin", "layout");
}

// ---- Discount codes ----

export async function saveCode(form: FormData) {
  await requireAdmin();
  const kind = s(form, "kind") === "fixed" ? "fixed" : "percent";
  const raw = s(form, "value").replace(",", ".");
  const value = kind === "fixed" ? Math.round(parseFloat(raw) * 100) : Math.round(parseFloat(raw));
  if (!(value > 0) || (kind === "percent" && value > 100)) throw new Error("Invalid value");
  const code = s(form, "code").toUpperCase().replace(/\s+/g, "");
  if (!code) throw new Error("Missing code");
  fail((await db().from("discount_codes").insert({
    code, kind, value,
    expires_at: s(form, "expires_at") ? new Date(s(form, "expires_at") + "T23:59:59").toISOString() : null,
    max_uses: s(form, "max_uses") ? parseInt(s(form, "max_uses")) : null,
  })).error);
  revalidatePath("/admin/codes");
}

export async function toggleCode(form: FormData) {
  await requireAdmin();
  fail((await db().from("discount_codes").update({ active: s(form, "active") === "1" }).eq("id", s(form, "id"))).error);
  revalidatePath("/admin/codes");
}

// ---- Services ----

export async function saveService(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const row = {
    name_fr: s(form, "name_fr"), name_en: s(form, "name_en"),
    description_fr: s(form, "description_fr"), description_en: s(form, "description_en"),
    duration_minutes: parseInt(s(form, "duration_minutes")), price_cents: cents(s(form, "price")),
    sort_order: parseInt(s(form, "sort_order") || "0"), active: s(form, "active") === "1",
  };
  if (!(row.name_en || row.name_fr) || !(row.duration_minutes > 0) || !(row.price_cents >= 0)) throw new Error("Invalid fields");
  if (id) fail((await db().from("services").update(row).eq("id", id)).error);
  else fail((await db().from("services").insert(row)).error);
  revalidatePath("/admin/services");
  refreshSite();
}

// ---- Availability ----

export async function addSlots(form: FormData) {
  await requireAdmin();
  // A Luxembourg date and one or more times (e.g. 10:00 and 14:30) → one offered time each
  const { luxToDate, timeToMinutes } = await import("@/lib/time");
  const date = s(form, "date");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Choose a date.");
  const times = form.getAll("time").map((v) => String(v).trim()).filter((v) => /^\d{2}:\d{2}$/.test(v));
  if (!times.length) throw new Error("Choose at least one time.");
  const rows = [...new Set(times)].map((t) => ({ starts_at: luxToDate(date, timeToMinutes(t)).toISOString() }));
  fail((await db().from("available_slots").upsert(rows, { onConflict: "starts_at", ignoreDuplicates: true })).error);
  revalidatePath("/admin/availability");
}

export async function deleteSlot(form: FormData) {
  await requireAdmin();
  fail((await db().from("available_slots").delete().eq("id", s(form, "id"))).error);
  revalidatePath("/admin/availability");
}

// ---- Settings ----

export async function saveSettings(form: FormData) {
  await requireAdmin();
  fail((await db().from("settings").update({
    business_name: s(form, "business_name"), owner_name: s(form, "owner_name"), address: s(form, "address"),
    email: s(form, "email"), phone: s(form, "phone"), vat_number: s(form, "vat_number"),
    business_permit: s(form, "business_permit"), vat_rate: parseFloat(s(form, "vat_rate").replace(",", ".")) || 0,
    instagram: s(form, "instagram").replace(/^@/, ""),
    min_notice_hours: parseInt(s(form, "min_notice_hours")) || 0,
    max_days_ahead: parseInt(s(form, "max_days_ahead")) || 90,
    slot_step_minutes: parseInt(s(form, "slot_step_minutes")) || 30,
  }).eq("id", 1)).error);
  revalidatePath("/admin/settings");
  refreshSite();
}

// ---- Blog ----

function slugify(text: string) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80) || "article";
}

export async function savePost(form: FormData) {
  await requireAdmin();
  const id = s(form, "id");
  const published = s(form, "published") === "1";
  const row: Record<string, unknown> = {
    title_fr: s(form, "title_fr"), title_en: s(form, "title_en"), body_fr: s(form, "body_fr"), body_en: s(form, "body_en"),
    cover_url: s(form, "cover_url"), video_url: s(form, "video_url"), published,
  };
  if (id) {
    const { data: old } = await db().from("posts").select("published_at").eq("id", id).single();
    if (published && !old?.published_at) row.published_at = new Date().toISOString();
    fail((await db().from("posts").update(row).eq("id", id)).error);
  } else {
    let slug = slugify(s(form, "title_en") || String(row.title_fr || ""));
    const { data: taken } = await db().from("posts").select("id").eq("slug", slug).maybeSingle();
    if (taken) slug = `${slug}-${Date.now().toString(36)}`;
    row.slug = slug;
    if (published) row.published_at = new Date().toISOString();
    fail((await db().from("posts").insert(row)).error);
  }
  refreshSite();
  redirect("/admin/posts");
}

export async function deletePost(form: FormData) {
  await requireAdmin();
  fail((await db().from("posts").delete().eq("id", s(form, "id"))).error);
  refreshSite();
  redirect("/admin/posts");
}

/** Gives the browser a one-time address to upload a photo or video straight to storage. */
export async function createUploadUrl(fileName: string): Promise<{ path: string; token: string; publicUrl: string }> {
  await requireAdmin();
  const ext = (fileName.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5);
  const path = `blog/${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  const { data, error } = await db().storage.from("media").createSignedUploadUrl(path);
  fail(error);
  const { data: pub } = db().storage.from("media").getPublicUrl(path);
  return { path, token: data!.token, publicUrl: pub.publicUrl };
}

export async function sendTestEmail(): Promise<{ ok: boolean; message: string }> {
  await requireAdmin();
  const settings = await getSettings();
  if (!settings.email) return { ok: false, message: "Add a contact email above first." };
  const error = await sendEmail(settings.email, "Test email from your website",
    "<p>Hello Katerina,</p><p>This is a test: booking confirmations will be sent the same way.</p>");
  return error ? { ok: false, message: error } : { ok: true, message: `Sent to ${settings.email}. Check the inbox (and Spam).` };
}

// ---- Reviews ----

export async function toggleReviewPublished(form: FormData) {
  await requireAdmin();
  const { data: r } = await db().from("reviews").select("published,consent_publish").eq("id", s(form, "id")).single();
  if (!r) return;
  if (!r.published && !r.consent_publish) throw new Error("This client did not agree to show the review on the website.");
  fail((await db().from("reviews").update({ published: !r.published }).eq("id", s(form, "id"))).error);
  revalidatePath("/admin/reviews");
  refreshSite();
}
