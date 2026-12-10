import Link from "next/link";
import { claimManagedProfile, claimProfileIntoAccount, logout } from "@/app/actions";
import { prisma } from "@/lib/db";
import { currentUser } from "@/lib/session";
import { mailConfigured } from "@/lib/mail";
import { getLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/dictionary";

// Link for the person of a family profile (made for them by someone else). Three cases:
// - already signed in: one button joins the profile to that account;
// - has an account: sign in here and the profile joins it;
// - no account yet: the profile becomes their account (email + password).
export default async function ClaimProfilePage({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string; mode?: string; email?: string }> }) {
  const { token } = await params;
  const locale = await getLocale();
  const t = (s: string) => translate(locale, s);
  const [{ error, mode, email }, profile, user] = await Promise.all([
    searchParams,
    prisma.user.findUnique({ where: { profileClaimToken: token }, select: { id: true, name: true, isManagedProfile: true, memberships: { select: { event: { select: { name: true } } } } } }),
    currentUser(),
  ]);
  if (!profile?.isManagedProfile) return <div className="card form-card"><p className="eyebrow">{t("Perfil familiar")}</p><h2>{t("L’enllaç ja no és vàlid")}</h2><p className="muted">{t("Demana a qui gestiona el perfil que et generi un enllaç nou.")}</p><Link className="button button-outline" href="/">{t("Tornar a l’inici")}</Link></div>;

  const events = profile.memberships.map((membership) => membership.event.name).join(", ");
  const heading = <div>
    <p className="eyebrow">{t("El teu perfil familiar")}</p>
    <h2>{t("Activa el perfil de")} {profile.name}</h2>
    <p className="muted small">{t("Algú ha creat aquest perfil per a tu a {events}. Quan l’activis, hi entraràs amb el teu compte i conservaràs la seva llista.").replace("{events}", events || "Wishy")}</p>
  </div>;
  const alert = error && <p className="alert" role="alert">{t(error)}</p>;
  const hidden = <input type="hidden" name="token" value={token} />;

  // Signed in with a real account: just join
  if (user && !user.isManagedProfile) return <div className="card form-card form-stack">
    {heading}{alert}
    <form action={claimProfileIntoAccount} className="form-stack">{hidden}
      <p>{t("Has entrat com a {name} ({email}).").replace("{name}", user.name).replace("{email}", user.email ?? "")}</p>
      <button className="button button-primary" type="submit">{t("Ajuntar-lo al meu compte")}</button>
    </form>
    <form action={logout}><button className="text-button" type="submit">{t("No ets tu? Tanca la sessió")}</button></form>
  </div>;

  const login = mode === "login";
  return <div className="card form-card form-stack">
    {heading}
    <nav className="tabs" aria-label={t("Accés al compte")}>
      <Link href={`/claim/${token}`} className="tab" aria-current={login ? undefined : "page"} replace>{t("No tinc compte")}</Link>
      <Link href={`/claim/${token}?mode=login`} className="tab" aria-current={login ? "page" : undefined} replace>{t("Ja tinc compte")}</Link>
    </nav>
    {alert}
    {login
      ? <form action={claimProfileIntoAccount} className="form-stack">{hidden}
          <p className="muted small">{t("Entra amb el teu compte de Wishy i el perfil s’hi ajuntarà.")}</p>
          <div className="field"><label htmlFor="email">{t("Correu electrònic")}</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} defaultValue={email} /></div>
          <div className="field"><label htmlFor="password">{t("Contrasenya")}</label><input id="password" name="password" type="password" autoComplete="current-password" required maxLength={128} /></div>
          <button className="button button-primary" type="submit">{t("Entrar i ajuntar el perfil")}</button>
          {mailConfigured() && <Link className="text-button" href="/forgot">{t("Has oblidat la contrasenya?")}</Link>}
        </form>
      : <form action={claimManagedProfile} className="form-stack">{hidden}
          <div className="field"><label htmlFor="email">{t("Correu electrònic")}</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
          <div className="field"><label htmlFor="password">{t("Contrasenya")}</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></div>
          <div className="field"><label htmlFor="confirmPassword">{t("Repeteix la contrasenya")}</label><input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></div>
          <button className="button button-primary" type="submit">{t("Activar el meu compte")}</button>
        </form>}
  </div>;
}
