"use server";

import { hasLocale } from "@/content";
import { orderSlots, type OrderField, type OrderState } from "@/content/order";

// Orders go to the handler behind the old site's form, so staff keep receiving
// them the same way. Set ORDER_ENDPOINT when that handler moves (for example
// once this site takes over the nufarul.com domain).
const LIVE_ENDPOINT = "https://nufarul.com/thank-you.html";

const limits: Record<OrderField, number> = { name: 100, phone: 30, email: 120, address: 200, date: 10, details: 2000 };

export async function sendOrder(_prev: OrderState, form: FormData): Promise<OrderState> {
  // hidden from people; only bots fill it in
  if (form.get("website")) return { status: "sent" };

  const raw = (key: string) => {
    const v = form.get(key);
    return typeof v === "string" ? v.trim() : "";
  };
  // single-line values may end up in e-mail headers, so no control characters
  const line = (key: OrderField) => raw(key).replace(/[\u0000-\u001f\u007f]+/g, " ").slice(0, limits[key]);

  const name = line("name");
  const phone = line("phone");
  const email = line("email");
  const address = line("address");
  const date = line("date");
  const details = raw("details").slice(0, limits.details);
  const slot = orderSlots.find((s) => s === raw("slot")) ?? "any";
  const lang = hasLocale(raw("lang")) ? raw("lang") : "ro";

  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Chisinau" }).format(new Date());
  const digits = phone.replace(/\D/g, "").length;

  const errors: OrderField[] = [];
  if (name.length < 2) errors.push("name");
  if (!/^[\d\s()+.-]+$/.test(phone) || digits < 8 || digits > 15) errors.push("phone");
  if (!/^[^\s@<>,;:"]+@[^\s@<>,;:"]+\.[^\s@<>,;:"]+$/.test(email)) errors.push("email");
  if (address.length < 5) errors.push("address");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || date < today) errors.push("date");
  if (errors.length) return { status: "invalid", errors };

  const body = new URLSearchParams({
    nume_prenume: name,
    telefon: phone,
    email,
    adresa: address,
    dataOra: `${date.split("-").reverse().join(".")}, ${slot === "any" ? "orice oră" : slot}`,
    comentarii: details,
    language: lang,
  });

  const endpoint = process.env.ORDER_ENDPOINT || (process.env.NODE_ENV === "production" ? LIVE_ENDPOINT : "");
  if (!endpoint) {
    console.info("[order] ORDER_ENDPOINT is not set, nothing sent in development:", Object.fromEntries(body));
    return { status: "sent" };
  }

  try {
    const res = await fetch(endpoint, { method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(15_000) });
    const reply = (await res.text()).trim();
    // the handler answers with one line of text; a full page means we reached something else
    if (!res.ok || !reply || /<html/i.test(reply)) throw new Error(`unexpected reply, HTTP ${res.status}`);
    return { status: "sent" };
  } catch (e) {
    console.error("[order] not delivered:", e);
    return { status: "failed" };
  }
}
