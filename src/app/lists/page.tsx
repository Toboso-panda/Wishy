import Link from "next/link";
import { Plus, Send } from "lucide-react";
import { createList } from "@/app/actions";
import { WishRow } from "@/components/lists/wish-row";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/permissions";
import { myDisplayEvents } from "@/lib/lists";
import { getLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/dictionary";

// My wishes, in two tabs:
// - "Tots els desitjos": every gift I own, with the events and wish lists it is in.
// - "Llistes": my wish lists (optional groups), from where several can be sent to an event.
export default async function MyWishes({ searchParams }: { searchParams: Promise<{ view?: string; error?: string; deleted?: string; saved?: string; removed?: string }> }) {
  const user = await requireUser();
  const { view, error, deleted, saved, removed } = await searchParams;
  const showLists = view === "lists";
  const locale = await getLocale();
  const t = (s: string) => translate(locale, s);
  const [wishes, lists, events] = await Promise.all([
    // Surprises others added to my list are never shown to me; reservation state isn't loaded at all
    prisma.item.findMany({
      where: { ownerId: user.id, isHiddenFromListOwner: false },
      orderBy: { createdAt: "desc" },
      select: {
        id: true, name: true, price: true, imagePath: true,
        eventEntries: { select: { event: { select: { id: true, name: true } } }, orderBy: { event: { date: "asc" } } },
        listEntries: { select: { list: { select: { id: true, name: true } } }, orderBy: { list: { createdAt: "asc" } } },
      },
    }),
    prisma.wishList.findMany({ where: { ownerId: user.id }, orderBy: { createdAt: "asc" }, include: { _count: { select: { items: true } } } }),
    myDisplayEvents(user.id),
  ]);
  const tab = (href: string, label: string, count: number, current: boolean) =>
    <Link href={href} className="tab" aria-current={current ? "page" : undefined}>{label} <span className="tab-count">{count}</span></Link>;

  return <>
    <section className="list-header">
      <div><p className="eyebrow">{t("Només els veus tu")}</p><h1>{t("Els meus desitjos")}</h1><p className="lead" style={{ marginBottom: 0 }}>{t("Tots els regals que t’agradarien, siguin a l’esdeveniment que siguin. Des d’aquí els pots tornar a fer servir en un altre.")}</p></div>
    </section>
    <nav className="tabs" aria-label={t("Els meus desitjos")}>
      {tab("/lists", t("Tots els desitjos"), wishes.length, !showLists)}
      {tab("/lists?view=lists", t("Llistes"), lists.length, showLists)}
    </nav>
    {error && <p className="alert">{t(error)}</p>}
    {saved && <p className="success-note">{t("Els canvis s’han desat.")}</p>}
    {removed && <p className="success-note">{t("S’ha esborrat el regal.")}</p>}
    {deleted && <p className="success-note">{t("S’ha esborrat la llista. Els seus regals continuen a «Tots els desitjos».")}</p>}

    {!showLists && <section aria-label={t("Tots els desitjos")}>
      <div className="tab-toolbar"><p className="muted small">{t("Cada regal diu a quins esdeveniments i llistes és.")}</p><Link className="button button-primary button-small" href="/lists/wishes/new"><Plus size={16} aria-hidden /> {t("Nou desig")}</Link></div>
      {wishes.length ? <ul className="wish-list">{wishes.map((wish) => {
        const inEvents = wish.eventEntries.map((entry) => entry.event);
        const inLists = wish.listEntries.map((entry) => entry.list);
        return <WishRow key={wish.id} userId={user.id} wish={wish} inEvents={inEvents} inLists={inLists}
          otherEvents={events.filter((event) => !inEvents.some((e) => e.id === event.id)).map(({ id, name }) => ({ id, name }))}
          otherLists={lists.filter((list) => !inLists.some((l) => l.id === list.id)).map(({ id, name }) => ({ id, name }))} />;
      })}</ul>
        : <div className="empty-state"><h3>{t("Encara no tens cap desig")}</h3><p className="small">{t("Quan afegeixis un regal a la teva llista d’un esdeveniment, també apareixerà aquí. També en pots apuntar un ara.")}</p><Link className="button button-primary" href="/lists/wishes/new">{t("Nou desig")}</Link></div>}
    </section>}

    {showLists && <section aria-label={t("Llistes")}>
      <p className="muted small tab-intro">{t("Les llistes de desitjos són opcionals: serveixen per agrupar idees, com «Llibres» o «Roba», i afegir-les de cop a un esdeveniment.")}</p>
      <form action={createList} className="card new-list-form">
        <label htmlFor="new-list-name">{t("Nova llista de desitjos")}</label>
        <div className="inline-form"><input id="new-list-name" name="name" required maxLength={80} placeholder={t("Per exemple, Llibres que vull llegir")} /><button className="button button-primary button-small" type="submit">＋ {t("Crear llista")}</button></div>
      </form>
      {lists.length ? <form method="get" action="/lists/send" className="lists-send">
        <div className="section-heading"><h2>{t("Les teves llistes de desitjos")}</h2></div>
        <div className="event-grid">{lists.map((list) => <div key={list.id} className="card event-card list-card">
          <label className="list-card-check" title={t("Seleccionar per enviar a un esdeveniment")}><input type="checkbox" name="lists" value={list.id} /><span className="sr-only">{t("Seleccionar")} {list.name}</span></label>
          <Link href={`/lists/${list.id}`} className="list-card-link">
            <div><p className="eyebrow">{t("Llista de desitjos")}</p><div className="event-card-title">{list.name}</div></div>
            <div className="muted small">{list._count.items} {list._count.items === 1 ? t("regal") : t("regals")} <span style={{ float: "right", color: "var(--green)" }}>{t("Obrir")} →</span></div>
          </Link>
        </div>)}</div>
        <div className="card send-panel">
          <div><h3><Send size={18} aria-hidden /> {t("Afegir a un esdeveniment")}</h3><p className="muted small">{t("Marca una o més llistes de desitjos, tria l’esdeveniment i després podràs treure els regals que no vulguis. Si un regal és a diverses llistes, només s’hi afegirà una vegada.")}</p></div>
          {events.length ? <div className="inline-form">
            <select name="event" required aria-label={t("Esdeveniment")} defaultValue=""><option value="" disabled>{t("Tria un esdeveniment…")}</option>{events.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select>
            <button className="button button-primary button-small" type="submit">{t("Continuar")} →</button>
          </div> : <p className="small muted">{t("Encara no formes part de cap esdeveniment on puguis tenir llista.")}</p>}
        </div>
      </form> : <div className="empty-state"><h3>{t("Encara no tens cap llista de desitjos")}</h3><p className="small">{t("Crea’n una a dalt si vols agrupar els teus desitjos.")}</p></div>}
    </section>}
  </>;
}
