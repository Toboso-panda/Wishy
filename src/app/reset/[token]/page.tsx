import Link from "next/link";
import { resetPassword } from "@/app/password-actions";
import { findPasswordReset } from "@/lib/password-reset";
import { getLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/dictionary";

// The link from the reset email: choose a new password
export default async function ResetPassword({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ token }, { error }, locale] = await Promise.all([params, searchParams, getLocale()]);
  const t = (s: string) => translate(locale, s);
  const reset = await findPasswordReset(token);
  if (!reset) return <div className="card form-card form-stack">
    <div><p className="eyebrow">{t("Recuperar la contrasenya")}</p><h2>{t("Aquest enllaç ja no funciona")}</h2></div>
    <p className="muted">{t("Potser ja l’has fet servir o ha passat més d’una hora. Demana’n un de nou.")}</p>
    <Link className="button button-primary" href="/forgot">{t("Demanar un enllaç nou")}</Link>
  </div>;
  return <form action={resetPassword} className="card form-card form-stack">
    <input type="hidden" name="token" value={token} />
    <div><p className="eyebrow">{t("Recuperar la contrasenya")}</p><h2>{t("Tria una contrasenya nova")}</h2><p className="muted small">{t("Per al compte {email}.").replace("{email}", reset.user.email ?? "")}</p></div>
    {error && <p className="alert" role="alert">{t(error)}</p>}
    <input type="email" name="email" autoComplete="username" value={reset.user.email ?? ""} readOnly hidden />
    <div className="field"><label htmlFor="password">{t("Contrasenya nova")}</label><input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /><span className="field-help">{t("Mínim 8 caràcters.")}</span></div>
    <div className="field"><label htmlFor="confirmPassword">{t("Repeteix la contrasenya")}</label><input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} maxLength={128} /></div>
    <button className="button button-primary" type="submit">{t("Desar i entrar")}</button>
  </form>;
}
