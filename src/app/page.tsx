import Link from "next/link";
import { ArrowRight, CalendarDays, CalendarPlus, Gift, Plus, Users } from "lucide-react";
import { AuthPanel } from "@/components/auth/auth-panel";
import { NoticeDialog } from "@/components/ui/notice-dialog";
import { mailConfigured } from "@/lib/mail";
import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { getLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/dictionary";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string; mode?: string; deleted?: string; passwordChanged?: string }> }) {
  const { error, mode, deleted, passwordChanged } = await searchParams;
  const user = await currentUser();
  const locale = await getLocale();
  const t = (s: string) => translate(locale, s);
  if (!user) return <div className="welcome-layout">
    <section className="welcome-copy"><p className="eyebrow">{t("Una manera senzilla d’organitzar els regals")}</p><h1>{t("Regals pensats")}<br />{t("amb estima")} <span aria-hidden>🎄</span></h1><p className="lead">{t("Llistes familiars per a Reis, aniversaris i tots aquells moments que val la pena celebrar.")}</p><div className="welcome-note"><span aria-hidden>❄</span><span>{t("Compartiu idees. Eviteu regals repetits. Gaudiu de la sorpresa.")}</span></div></section>
    <AuthPanel error={error} initialMode={mode === "login" ? "login" : "register"} canResetPassword={mailConfigured()} />
  </div>;

  const [events, giftCount, myEntries] = await Promise.all([
    prisma.event.findMany({
      where: { members: { some: { userId: user.id } } }, orderBy: [{ date: "asc" }, { createdAt: "desc" }],
      include: { _count: { select: { members: true } } },
    }),
    prisma.item.count({ where: { ownerId: user.id, isHiddenFromListOwner: false } }),
    prisma.eventItem.groupBy({ by: ["eventId"], where: { item: { ownerId: user.id, isHiddenFromListOwner: false } }, _count: { _all: true } }),
  ]);
  const giftsIn = new Map(myEntries.map((entry) => [entry.eventId, entry._count._all]));
  const dateFormat = new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "ca-ES", { dateStyle: "long" });
  const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? t(one) : t(many)}`;
  const yourGifts = (count: number) => count === 0 ? t("La teva llista encara és buida") : count === 1 ? t("La teva llista: 1 regal") : t("La teva llista: {count} regals").replace("{count}", String(count));
  return <>
    <section className="home-greeting"><h1>{t("Hola")}, {user.name} <span aria-hidden>👋</span></h1><p className="lead">{events.length ? t("Què vols fer?") : t("Comencem?")}</p></section>
    {passwordChanged && <NoticeDialog title={t("Contrasenya canviada")} message={t("Ja has entrat amb la contrasenya nova.")} />}
    {deleted && <NoticeDialog title={t("S’ha eliminat l’esdeveniment.")} message={t("Les reserves d’aquest esdeveniment s’han esborrat. Els regals continuen als desitjos de cadascú.")} />}

    {/* Events come first: that is where the family is and where your list for each occasion lives */}
    {events.length ? <section aria-labelledby="home-events">
      <div className="section-heading"><h2 id="home-events">{t("Els teus esdeveniments")}</h2></div>
      <div className="home-events">{events.map((event) => {
        const mine = giftsIn.get(event.id) ?? 0;
        const hasOwnList = event.listMode === "EVERY_MEMBER_LIST" || event.primaryListOwnerId === user.id;
        return <article className="card home-event" key={event.id}>
          <Link href={`/events/${event.id}`} className="home-event-title">{event.name}</Link>
          <p className="event-card-facts">
            {event.date && <span><CalendarDays size={15} aria-hidden /> {dateFormat.format(event.date)}</span>}
            <span><Users size={15} aria-hidden /> {plural(event._count.members, "persona", "persones")}</span>
          </p>
          {hasOwnList && <p className={`event-card-mine${mine ? "" : " empty"}`}>{yourGifts(mine)}</p>}
          <div className="home-event-actions">
            {hasOwnList && <Link className="button button-primary" href={`/events/${event.id}/members/${user.id}/items/new`}><Plus size={18} aria-hidden /> {t("Afegir regal")}</Link>}
            <Link className={`button ${hasOwnList ? "button-outline" : "button-primary"}`} href={`/events/${event.id}`}>{t("Entrar")} <ArrowRight size={17} aria-hidden /></Link>
          </div>
        </article>;
      })}</div>
    </section> : <section className="home-steps" aria-labelledby="home-start">
      {/* Nobody to share with yet: explain the three steps and offer both ways in */}
      <h2 id="home-start">{t("Com funciona")}</h2>
      <ol>
        <li><span className="home-step-number">1</span><span><strong>{t("Entra a un esdeveniment")}</strong>{t("Obre l’enllaç que t’ha enviat la família, o crea’n un tu i convida-la.")}</span></li>
        <li><span className="home-step-number">2</span><span><strong>{t("Afegeix els teus regals")}</strong>{t("Apunta a la teva llista què t’agradaria rebre, amb foto o enllaç si vols.")}</span></li>
        <li><span className="home-step-number">3</span><span><strong>{t("La família tria")}</strong>{t("Cadascú reserva un regal i ningú en compra un de repetit.")}</span></li>
      </ol>
      <Link className="button button-primary" href="/events/new"><CalendarPlus size={18} aria-hidden /> {t("Crear un esdeveniment")}</Link>
    </section>}

    {/* Second-level places: kept small so the events stay the main thing */}
    <nav className="home-more" aria-label={t("Més opcions")}>
      <Link href="/lists" className="card home-more-link">
        <span className="home-more-icon" aria-hidden><Gift size={22} /></span>
        <span className="home-more-text">
          <strong>{t("Els meus desitjos")}</strong>
          <span>{giftCount ? `${plural(giftCount, "desig guardat", "desitjos guardats")} · ${t("només els veus tu")}` : t("Idees de regals guardades, només per a tu.")}</span>
        </span>
        <ArrowRight size={18} aria-hidden className="home-more-go" />
      </Link>
      {events.length > 0 && <Link href="/events/new" className="card home-more-link">
        <span className="home-more-icon" aria-hidden><CalendarPlus size={22} /></span>
        <span className="home-more-text">
          <strong>{t("Crear un esdeveniment")}</strong>
          <span>{t("Reis, un aniversari, un casament… Convida la família amb un enllaç.")}</span>
        </span>
        <ArrowRight size={18} aria-hidden className="home-more-go" />
      </Link>}
    </nav>
  </>;
}
