import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, hasLocale } from "@/content";
import { phones, tel, fmtPhone } from "@/content/site";
import OrderForm from "@/components/OrderForm";
import { Arrow, Phone } from "@/components/Icons";
import { Container, PageHero } from "@/components/ui";

export async function generateMetadata({ params }: PageProps<"/[lang]/comanda">): Promise<Metadata> {
  const { lang } = await params;
  if (!hasLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    title: t.nav.order,
    description: t.orderPage.lead,
    alternates: { canonical: `/${lang}/comanda`, languages: { ro: "/ro/comanda", ru: "/ru/comanda" } },
  };
}

export default async function OrderPage({ params }: PageProps<"/[lang]/comanda">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  const t = getDictionary(lang);
  const o = t.orderPage;

  return (
    <main>
      <PageHero crumbs={[{ href: `/${lang}`, label: t.nav.home }, { label: t.nav.order }]} title={o.title} accent={o.titleAccent} lead={o.lead} />

      <Container className="grid items-start gap-5 pb-24 md:pb-36 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <OrderForm t={o} lang={lang} />
        </div>

        <aside className="rounded-[28px] bg-ink-deep p-7 text-white md:p-9 lg:sticky lg:top-28 lg:col-span-4">
          <p className="text-[13px] uppercase tracking-[0.16em] text-white/50">{o.nextTitle}</p>
          <ol className="mt-6 space-y-5">
            {o.next.map((s, i) => (
              <li key={s} className="flex gap-4 text-[15px] leading-relaxed text-white/85">
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/20 text-[13px] tabular-nums text-white/70">{i + 1}</span>
                <span className="pt-1">{s}</span>
              </li>
            ))}
          </ol>

          <p className="mt-9 border-t border-white/12 pt-7 text-[13px] uppercase tracking-[0.16em] text-white/50">{t.common.orderByPhone}</p>
          <div className="mt-5 flex flex-col gap-2">
            {phones.delivery.map((n) => (
              <a key={n} href={tel(n)} className="group flex items-center justify-between rounded-2xl border border-white/15 px-4 py-3.5 transition-colors hover:border-azure hover:bg-azure">
                <span className="text-[20px] font-medium tabular-nums tracking-tight">{fmtPhone(n)}</span>
                <Phone className="size-4.5 transition-transform group-hover:rotate-12" />
              </a>
            ))}
          </div>
          <p className="mt-4 text-[13.5px] leading-relaxed text-white/55">{t.common.orderHours}</p>
          <Link href={`/${lang}/servicii/livrare`} className="group mt-6 flex items-center justify-between border-t border-white/12 pt-5 text-[15px] text-white/85 hover:text-white">
            {t.delivery.more}
            <Arrow className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </aside>
      </Container>
    </main>
  );
}
