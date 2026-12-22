// Booking → payment → confirmation, from start to finish, on the private stack (stack.mjs).
// V-numbers: specs/001-persistent-backend/quickstart.md §4. V2, V3 (Google sign-in) need a real
// Google client, and V18, V19 are browser screens, so they are checked by hand.
import { createHmac } from "node:crypto";
import { createRequire } from "node:module";
import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as stack from "./stack.mjs";

const require = createRequire(import.meta.url);
const pricing = require("../../api/_lib/pricing.js");
const { sql, mail, API_URL } = stack;

const inDays = (n) => pricing.addDays(pricing.istDate(), n);
const newClient = () => createClient(stack.SUPABASE_URL, stack.ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

async function api(path, { token, body, method = "POST", headers = {} } = {}) {
  const res = await fetch(`${API_URL}/api/${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }), ...headers },
    body: method === "GET" ? undefined : typeof body === "string" ? body : JSON.stringify(body ?? {}),
  });
  return { ...(await res.json()), status: res.status };
}

let people = 0;
/** Signs up through Supabase Auth and, unless told not to, confirms the email. */
async function person({ email = `guest${++people}@example.com`, confirm = true, role } = {}) {
  const db = newClient();
  const password = "correct-horse-battery";
  const { data, error } = await db.auth.signUp({ email, password, options: { data: { full_name: "Test Guest", phone: "9800000000" } } });
  if (error) throw error;
  if (!confirm) return { email, id: data.user.id };
  sql(`update auth.users set email_confirmed_at = now() ${role ? `, raw_app_meta_data = raw_app_meta_data || '{"role":"${role}"}'` : ""} where email = '${email}'`);
  const signIn = async () => {
    const client = newClient();
    const { data: s, error: e } = await client.auth.signInWithPassword({ email, password });
    if (e) throw e;
    return { db: client, token: s.session.access_token };
  };
  return { email, id: data.user.id, signIn, ...(await signIn()) };
}

const bookTrek = (who, extra) => api("bookings", { token: who.token, body: { type: "trek", slug: "kuari-pass", date: inDays(60), groupSize: 1, ...extra } });
const order = (who, bookingId, kind = "full", bookingType = "trek") => api("create-order", { token: who.token, body: { bookingType, bookingId, kind } });
const sign = (o, p) => createHmac("sha256", stack.RAZORPAY_SECRET).update(`${o}|${p}`).digest("hex");
const verify = (who, p) =>
  api("verify-payment", { token: who.token, body: { razorpay_order_id: p.order_id, razorpay_payment_id: p.id, razorpay_signature: sign(p.order_id, p.id) } });
function webhook(event, p, secret = stack.WEBHOOK_SECRET) {
  const body = JSON.stringify({ event, payload: { payment: { entity: p } } });
  return api("razorpay-webhook", { body, headers: { "x-razorpay-signature": createHmac("sha256", secret).update(body).digest("hex") } });
}
const cron = () => api("cron", { method: "GET", token: stack.CRON_SECRET });
const bookingRow = (id, table = "trek_bookings") => JSON.parse(sql(`select row_to_json(b) from public.${table} b where id = '${id}'`));
const paymentsOf = (id) => JSON.parse(sql(`select coalesce(json_agg(p order by created_at), '[]') from public.payments p where '${id}' in (booking_id, course_booking_id)`));
const receipts = (p) => Number(sql(`select count(*) from public.notifications where dedupe_key = 'payment_receipt:${p.id}'`));

beforeAll(stack.start);
afterAll(stack.stop);

describe("booking", () => {
  it("V1 is saved with its price and seen from another device", async () => {
    const a = await person();
    const booked = await bookTrek(a, { slug: "tungnath", groupSize: 2 });
    expect(booked.status).toBe(201);
    const b = await a.signIn();
    const { data } = await b.db.from("trek_bookings").select("*");
    expect(data).toHaveLength(1);
    expect(data[0]).toMatchObject({ id: booked.bookingId, amount: booked.amount, group_size: "2", status: "pending" });
    expect(mail.sent.some((m) => m.to === a.email && m.subject.startsWith("Booking received"))).toBe(true);
    expect(mail.sent.some((m) => m.to === "business@example.com")).toBe(true);
  });

  it("V4, V5 charges the price stored at booking, never one from the browser or a newer catalog", async () => {
    const a = await person();
    const { bookingId, amount } = await bookTrek(a, { amount: 1 });
    expect(amount).toBeGreaterThan(100_000);
    expect(bookingRow(bookingId).amount).toBe(amount);
    sql(`update public.trek_bookings set amount = 123400 where id = '${bookingId}'`); // as if the catalog price changed since
    expect((await order(a, bookingId)).amount).toBe(123400);
  });

  it("V11 joins a signed-out course booking to the verified owner of that email only", async () => {
    const email = "course-guest@example.com";
    const { bookingId } = await api("bookings", {
      body: { type: "course", slug: "skiing-course", date: inDays(40), groupSize: 1, contact: { name: "Guest", email, phone: "9800000001" } },
    });
    const other = await person();
    expect((await api("account", { token: other.token, body: { action: "claim" } })).claimed).toBe(0);
    expect((await order(other, bookingId, "full", "course")).status).toBe(404);
    const owner = await person({ email });
    expect((await api("account", { token: owner.token, body: { action: "claim" } })).claimed).toBe(1);
    const o = await order(owner, bookingId, "full", "course");
    expect((await verify(owner, stack.razorpay.pay(o.orderId))).paymentState).toBe("fully_paid");
    expect(bookingRow(bookingId, "course_bookings").status).toBe("confirmed");
  });

  it("V12 an admin's status changes are recorded and reach the customer", async () => {
    const a = await person();
    const admin = await person({ role: "admin" });
    const { bookingId } = await bookTrek(a);
    for (const status of ["cancelled", "pending"]) {
      const { data } = await admin.db.from("trek_bookings").update({ status }).eq("id", bookingId).select("status");
      expect(data).toEqual([{ status }]);
      expect((await a.db.from("trek_bookings").select("status").single()).data.status).toBe(status);
    }
    const { data: events } = await admin.db.from("booking_status_events").select("changed_by").eq("booking_id", bookingId);
    expect(events).toEqual([{ changed_by: admin.id }, { changed_by: admin.id }]);
  });

  it("V13 customers can't see each other's records or mark their own booking paid", async () => {
    const [a, b] = [await person(), await person()];
    const { bookingId } = await bookTrek(a);
    await order(a, bookingId);
    for (const table of ["trek_bookings", "payments", "notifications", "booking_status_events"]) {
      expect((await b.db.from(table).select("*")).data).toEqual([]);
    }
    expect((await b.db.from("profiles").select("id")).data).toEqual([{ id: b.id }]);
    expect((await order(b, bookingId)).status).toBe(404);
    const forged = await a.db.from("trek_bookings").update({ payment_state: "fully_paid", amount_paid: 1 }).eq("id", bookingId).select();
    expect(forged.data ?? []).toEqual([]);
    expect((await a.db.rpc("apply_payment", { p_order_id: "x", p_payment_id: "y", p_amount: 1, p_method: "upi" })).error).toBeTruthy();
    expect(bookingRow(bookingId).payment_state).toBe("unpaid");
  });

  it("V20 a customer can cancel an unpaid booking but not a paid one", async () => {
    const a = await person();
    const unpaid = await bookTrek(a);
    const paid = await bookTrek(a, { date: inDays(61) });
    await verify(a, stack.razorpay.pay((await order(a, paid.bookingId)).orderId));
    const cancel = async (id) => (await a.db.from("trek_bookings").update({ status: "cancelled" }).eq("id", id).select("id")).data ?? [];
    expect(await cancel(unpaid.bookingId)).toHaveLength(1);
    expect(await cancel(paid.bookingId)).toHaveLength(0);
    expect((await order(a, unpaid.bookingId)).status).toBe(409);
  });

  it("V21 deleting the account keeps the payment, without the person", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    await verify(a, stack.razorpay.pay((await order(a, bookingId)).orderId));
    expect(await api("account", { token: a.token, body: { action: "delete", confirm: "DELETE" } })).toMatchObject({ deleted: true });
    expect(paymentsOf(bookingId)).toMatchObject([{ status: "paid", user_id: null }]);
    expect(sql(`select count(*) from auth.users where email = '${a.email}'`)).toBe("0");
    expect(sql(`select count(*) from public.notifications where recipient = '${a.email}'`)).toBe("0");
  });

  it("V22 an activity request is saved with nothing to pay", async () => {
    const a = await person();
    const row = { user_id: a.id, activity_name: "Rafting", activity_type: "Water", activity_date: inDays(20), group_size: "2", message: "" };
    const { data } = await a.db.from("activity_bookings").insert(row).select().single();
    const admin = await person({ role: "admin" });
    expect((await admin.db.from("activity_bookings").select("id").eq("id", data.id)).data).toHaveLength(1);
    expect(data).not.toHaveProperty("amount");
  });
});

describe("payment", () => {
  it("V6, V10 takes a 30% advance, then the balance, then nothing more", async () => {
    const a = await person();
    const { bookingId, amount } = await bookTrek(a);
    const first = await order(a, bookingId, "advance");
    expect(first.amount).toBe(Math.ceil((amount * 0.3) / 100) * 100);
    expect(await verify(a, stack.razorpay.pay(first.orderId))).toMatchObject({ status: 200, paymentState: "advance_paid", bookingStatus: "confirmed" });
    expect(bookingRow(bookingId).balance_due_date).toBe(inDays(45));
    const second = await order(a, bookingId, "balance");
    expect(second.amount).toBe(amount - first.amount);
    expect((await verify(a, stack.razorpay.pay(second.orderId))).paymentState).toBe("fully_paid");
    expect(paymentsOf(bookingId).map((p) => p.kind)).toEqual(["advance", "balance"]);
    expect(bookingRow(bookingId).amount_paid).toBe(amount);
    expect((await order(a, bookingId)).status).toBe(409);
  });

  it("V7 offers no advance 15 days or less before the start", async () => {
    const a = await person();
    const { bookingId, advanceAllowed } = await bookTrek(a, { date: inDays(10) });
    expect(advanceAllowed).toBe(false);
    expect((await order(a, bookingId, "advance")).status).toBe(400);
    expect((await order(a, bookingId, "full")).status).toBe(200);
  });

  it("V8, V9 the webhook alone confirms it, once, with one receipt", async () => {
    const a = await person();
    const { bookingId, amount } = await bookTrek(a);
    const p = stack.razorpay.pay((await order(a, bookingId)).orderId);
    expect((await webhook("payment.captured", p, "wrong secret")).status).toBe(400);
    expect(bookingRow(bookingId).status).toBe("pending");
    expect((await webhook("payment.captured", p)).status).toBe(200);
    expect(bookingRow(bookingId).status).toBe("confirmed");
    const reports = await Promise.all([webhook("payment.captured", p), webhook("order.paid", p), verify(a, p), webhook("payment.captured", p)]);
    expect(reports.map((r) => r.status)).toEqual([200, 200, 200, 200]);
    expect(bookingRow(bookingId)).toMatchObject({ status: "confirmed", payment_state: "fully_paid", amount_paid: amount });
    expect(receipts(p)).toBe(1);
    expect(mail.sent.filter((m) => m.to === a.email && m.subject.toLowerCase().includes("payment"))).toHaveLength(1);
  });

  it("a failed try doesn't confirm anything, and paying again does", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const { orderId } = await order(a, bookingId);
    const failed = stack.razorpay.pay(orderId, "failed");
    expect((await webhook("payment.failed", { ...failed, error_description: "Declined" })).status).toBe(200);
    expect(bookingRow(bookingId).status).toBe("pending");
    expect((await verify(a, failed)).status).toBe(409);
    const retry = await order(a, bookingId);
    expect(retry.orderId).toBe(orderId);
    await verify(a, stack.razorpay.pay(orderId));
    expect(bookingRow(bookingId).status).toBe("confirmed");
  });

  it("refuses a forged payment signature", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const { orderId } = await order(a, bookingId);
    const res = await api("verify-payment", { token: a.token, body: { razorpay_order_id: orderId, razorpay_payment_id: "pay_fake", razorpay_signature: "0".repeat(64) } });
    expect(res.status).toBe(400);
    expect(bookingRow(bookingId).status).toBe("pending");
  });

  it("collects a payment the bank approved but Razorpay hadn't captured", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const p = stack.razorpay.pay((await order(a, bookingId)).orderId, "authorized");
    expect((await verify(a, p)).status).toBe(200);
    expect(p.status).toBe("captured");
    expect(bookingRow(bookingId).status).toBe("confirmed");
  });

  it("the last seats can't be sold twice", async () => {
    const [a, b] = [await person(), await person()];
    const date = inDays(75);
    sql(`insert into public.trek_departures (trek_slug, start_date, capacity) values ('kuari-pass', '${date}', 2)`);
    const [x, y] = [await bookTrek(a, { date, groupSize: 2 }), await bookTrek(b, { date, groupSize: 2 })];
    const statuses = (await Promise.all([order(a, x.bookingId), order(b, y.bookingId)])).map((r) => r.status);
    expect(statuses.sort()).toEqual([200, 409]);
  });

  it("money for a booking cancelled meanwhile is kept on record and flagged for refund", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const p = stack.razorpay.pay((await order(a, bookingId)).orderId);
    sql(`update public.trek_bookings set status = 'cancelled' where id = '${bookingId}'`);
    expect((await webhook("payment.captured", p)).status).toBe(200);
    expect(bookingRow(bookingId)).toMatchObject({ status: "cancelled", amount_paid: 0 });
    expect(paymentsOf(bookingId)[0]).toMatchObject({ status: "paid", failure_reason: expect.stringContaining("Needs refund") });
  });

  it("V17 says so when Razorpay isn't available, and can be paid later", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const key = process.env.RAZORPAY_KEY_ID;
    delete process.env.RAZORPAY_KEY_ID;
    const off = await order(a, bookingId);
    process.env.RAZORPAY_KEY_ID = key;
    expect(off).toMatchObject({ status: 503, error: expect.stringContaining("WhatsApp") });
    stack.razorpay.state.down = true;
    const down = await order(a, bookingId);
    stack.razorpay.state.down = false;
    expect(down.status).toBe(502);
    expect((await order(a, bookingId)).status).toBe(200);
  });
});

describe("a payment nobody told us about (tab closed, webhook missing)", () => {
  async function paidSilently(status) {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    const p = stack.razorpay.pay((await order(a, bookingId)).orderId, status);
    expect(bookingRow(bookingId).status).toBe("pending");
    return { a, bookingId, p };
  }

  it("is confirmed when the customer opens their dashboard", async () => {
    const { a, bookingId, p } = await paidSilently();
    expect((await api("account", { token: a.token, body: { action: "claim" } })).status).toBe(200);
    expect(bookingRow(bookingId)).toMatchObject({ status: "confirmed", payment_state: "fully_paid" });
    expect(receipts(p)).toBe(1);
  });

  it("is confirmed, not charged again, when the customer presses Pay again", async () => {
    const { a, bookingId } = await paidSilently();
    expect(await order(a, bookingId)).toMatchObject({ status: 409, alreadyPaid: true });
    expect(bookingRow(bookingId).status).toBe("confirmed");
    expect(paymentsOf(bookingId)).toHaveLength(1);
  });

  it("is confirmed by the daily job, even if only approved, and only once", async () => {
    const { bookingId, p } = await paidSilently("authorized");
    expect((await cron()).confirmed).toBe(1);
    expect(bookingRow(bookingId).status).toBe("confirmed");
    expect((await cron()).confirmed).toBe(0);
    expect(receipts(p)).toBe(1);
  });

  it("one order Razorpay doesn't know doesn't stop the others", async () => {
    const lost = await paidSilently();
    const stale = await paidSilently();
    sql(`update public.payments set razorpay_order_id = 'order_testmode' where booking_id = '${stale.bookingId}'`);
    expect((await cron()).confirmed).toBe(1);
    expect(bookingRow(lost.bookingId).status).toBe("confirmed");
    // Paying again replaces the order made under the old Test Mode keys instead of reopening it.
    const fresh = await order(stale.a, stale.bookingId);
    expect(fresh.status).toBe(200);
    expect(fresh.orderId).not.toBe("order_testmode");
    expect((await order(stale.a, stale.bookingId)).orderId).toBe(fresh.orderId);
  });

  it("the daily job still sends its emails when Razorpay is down", async () => {
    stack.razorpay.state.down = true;
    const res = await cron();
    stack.razorpay.state.down = false;
    expect(res).toMatchObject({ status: 200, confirmed: 0 });
  });
});

describe("emails and the daily job", () => {
  it("V14 a broken mailbox never loses a booking, and the email goes out later", async () => {
    const a = await person();
    mail.broken = true;
    const booked = await bookTrek(a);
    mail.broken = false;
    expect(booked.status).toBe(201);
    const status = () => sql(`select status from public.notifications where dedupe_key = 'booking_received:${booked.bookingId}'`);
    expect(status()).toBe("failed");
    await cron();
    expect(status()).toBe("sent");
  });

  it("V15, V16 reminds once a week before the balance is due, and counts overdue ones", async () => {
    const a = await person();
    const { bookingId } = await bookTrek(a);
    await verify(a, stack.razorpay.pay((await order(a, bookingId, "advance")).orderId));
    sql(`update public.trek_bookings set balance_due_date = '${inDays(7)}' where id = '${bookingId}'`);
    expect((await cron()).reminders).toBe(1);
    expect((await cron()).reminders).toBe(0);
    const before = (await cron()).overdue;
    sql(`update public.trek_bookings set balance_due_date = '${inDays(-1)}' where id = '${bookingId}'`);
    expect((await cron()).overdue).toBe(before + 1);
    expect(bookingRow(bookingId)).toMatchObject({ status: "confirmed", payment_state: "advance_paid" });
  });

  it("only Vercel can run the daily job", async () => {
    expect((await api("cron", { method: "GET", token: "guess" })).status).toBe(401);
  });
});
