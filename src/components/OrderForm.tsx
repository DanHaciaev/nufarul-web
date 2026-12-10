"use client";

import { startTransition, useActionState, useEffect, useRef, type ReactNode } from "react";
import { sendOrder } from "@/app/[lang]/comanda/actions";
import type { Dict, Locale } from "@/content";
import { orderSlots, type OrderField } from "@/content/order";
import { fmtPhone, phones, tel } from "@/content/site";
import { Arrow, Lotus } from "./Icons";

const control =
  "w-full rounded-2xl border border-line bg-paper px-4.5 text-[16px] text-ink outline-none transition-[border-color,background-color,box-shadow] duration-300 placeholder:text-muted/70 hover:border-ink/25 focus:border-azure focus:bg-white focus:shadow-[0_0_0_4px_rgba(10,143,214,.12)] aria-invalid:border-[#b3402f]";

export default function OrderForm({ t, lang }: { t: Dict["orderPage"]; lang: Locale }) {
  const [state, action, pending] = useActionState(sendOrder, { status: "idle" });
  const form = useRef<HTMLFormElement>(null);
  const done = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "invalid") form.current?.querySelector<HTMLElement>(`[name="${state.errors[0]}"]`)?.focus();
    if (state.status === "sent") done.current?.focus();
  }, [state]);

  if (state.status === "sent") {
    return (
      <div ref={done} tabIndex={-1} role="status" className="flex min-h-[460px] flex-col items-center justify-center rounded-[28px] border border-line bg-white p-8 text-center outline-none md:p-14">
        <Lotus className="w-28 text-azure" />
        <h2 className="mt-8 text-[clamp(30px,3.6vw,46px)] font-medium leading-[1.05] tracking-[-0.03em]">
          {t.sentTitle} <span className="serif-accent text-[1.08em] text-brand">{t.sentAccent}</span>
        </h2>
        <p className="mt-5 max-w-[420px] text-[17px] leading-relaxed text-ink/70">{t.sentText}</p>
      </div>
    );
  }

  const invalid = (f: OrderField) => state.status === "invalid" && state.errors.includes(f);
  const field = (name: OrderField) => ({
    id: `order-${name}`,
    name,
    "aria-invalid": invalid(name) || undefined,
    "aria-describedby": invalid(name) ? `order-${name}-error` : undefined,
  });
  const wrap = (name: OrderField, error?: string) => ({ id: `order-${name}`, label: t.fields[name], error: invalid(name) ? error : undefined });

  return (
    <form
      ref={form}
      action={action}
      noValidate
      // submitting by hand keeps what was typed if the order is rejected
      onSubmit={(e) => {
        e.preventDefault();
        if (pending) return;
        const data = new FormData(e.currentTarget);
        startTransition(() => action(data));
      }}
      className="rounded-[28px] border border-line bg-white p-6 md:p-10"
    >
      <input type="hidden" name="lang" value={lang} />
      <div className="hidden" aria-hidden>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <Field {...wrap("name", t.errors.name)}>
          <input {...field("name")} type="text" required maxLength={100} autoComplete="name" className={`${control} h-14`} />
        </Field>
        <Field {...wrap("phone", t.errors.phone)}>
          <input {...field("phone")} type="tel" required maxLength={30} autoComplete="tel" placeholder="069 123 456" className={`${control} h-14`} />
        </Field>
        <Field {...wrap("email", t.errors.email)} className="sm:col-span-2">
          <input {...field("email")} type="email" required maxLength={120} autoComplete="email" placeholder="nume@exemplu.md" className={`${control} h-14`} />
        </Field>
        <Field {...wrap("address", t.errors.address)} className="sm:col-span-2">
          <input {...field("address")} type="text" required maxLength={200} autoComplete="street-address" placeholder={t.addressHint} className={`${control} h-14`} />
        </Field>

        <Field {...wrap("date", t.errors.date)} className="sm:col-span-2">
          <input
            {...field("date")}
            type="date"
            required
            onFocus={(e) => {
              e.currentTarget.min = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Chisinau" }).format(new Date());
            }}
            className={`${control} h-14 appearance-none`}
          />
        </Field>
        <fieldset className="min-w-0 sm:col-span-2">
          <legend className="text-[14px] font-medium text-ink/80">{t.slot}</legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {orderSlots.map((s) => (
              <label
                key={s}
                className="cursor-pointer rounded-full border border-line bg-white px-4.5 py-2.5 text-[14px] tabular-nums text-ink/75 transition-colors duration-300 hover:border-ink/40 hover:text-ink has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-azure"
              >
                <input type="radio" name="slot" value={s} defaultChecked={s === "any"} className="sr-only" />
                {s === "any" ? t.anyTime : s}
              </label>
            ))}
          </div>
        </fieldset>

        <Field {...wrap("details")} className="sm:col-span-2">
          <textarea {...field("details")} rows={5} maxLength={2000} placeholder={t.detailsHint} className={`${control} block resize-y py-4 leading-relaxed`} />
        </Field>
      </div>

      {state.status === "failed" && (
        <p role="alert" className="mt-6 rounded-[20px] bg-sand-100 px-6 py-5 text-[15px] leading-relaxed text-[#6b4e1a]">
          {t.failed}{" "}
          <a href={tel(phones.delivery[0])} className="whitespace-nowrap font-medium underline underline-offset-4">
            {fmtPhone(phones.delivery[0])}
          </a>
        </p>
      )}

      <div className="mt-8 flex flex-col gap-5 border-t border-line pt-8 sm:flex-row sm:items-center">
        <button
          type="submit"
          aria-disabled={pending}
          className="group inline-flex shrink-0 items-center justify-center gap-3 rounded-full bg-azure px-8 py-4 text-[16px] font-medium text-white shadow-[0_14px_30px_-12px_rgba(10,143,214,.7)] transition-[background-color,transform,opacity] duration-300 hover:-translate-y-0.5 hover:bg-[#0780c1] aria-disabled:cursor-wait aria-disabled:opacity-60"
        >
          {pending ? t.sending : t.submit}
          <Arrow className="size-4.5 transition-transform duration-300 group-hover:translate-x-1" />
        </button>
        <p className="text-[13.5px] leading-relaxed text-muted">{t.note}</p>
      </div>
    </form>
  );
}

function Field({ id, label, error, className = "", children }: { id: string; label: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={id} className="mb-2.5 block text-[14px] font-medium text-ink/80">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-[13.5px] text-[#b3402f]">
          {error}
        </p>
      )}
    </div>
  );
}
