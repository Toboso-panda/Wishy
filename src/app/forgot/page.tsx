import Link from "next/link";
import { requestPasswordReset } from "@/app/password-actions";
import { getLocale } from "@/lib/i18n";
import { translate } from "@/lib/i18n/dictionary";

// "He oblidat la contrasenya": asks for the email and sends a link
export default async function ForgotPassword({ searchParams }: { searchParams: Promise<{ error?: string; sent?: string }> }) {
  const { error, sent } = await searchParams;
  const locale = await getLocale();
  const t = (s: string) => translate(locale, s);
  if (sent) return <div className="card form-card form-stack" role="status">
    <div><p className="eyebrow">{t("Recuperar la contrasenya")}</p><h2>{t("Mira el teu correu")}</h2></div>
    <p>{t("Si {email} té un compte de Wishy, t’hi acabem d’enviar un enllaç per triar una contrasenya nova. Caduca d’aquí a una hora.").replace("{email}", sent)}</p>
    <p className="muted small">{t("No t’arriba? Mira a la carpeta de correu brossa o de promocions, o torna-ho a provar d’aquí a un parell de minuts.")}</p>
    <div className="toolbar"><Link className="button button-outline" href="/forgot">{t("Tornar-ho a provar")}</Link><Link className="button button-primary" href="/?mode=login">{t("Tornar a entrar")}</Link></div>
  </div>;
  return <form action={requestPasswordReset} className="card form-card form-stack">
    <div><p className="eyebrow">{t("Recuperar la contrasenya")}</p><h2>{t("Has oblidat la contrasenya?")}</h2><p className="muted small">{t("Escriu el correu amb què vas crear el compte i t’enviarem un enllaç per triar-ne una de nova.")}</p></div>
    {error && <p className="alert" role="alert">{t(error)}</p>}
    <div className="field"><label htmlFor="email">{t("Correu electrònic")}</label><input id="email" name="email" type="email" autoComplete="email" required maxLength={254} /></div>
    <button className="button button-primary" type="submit">{t("Enviar l’enllaç")}</button>
    <Link className="text-button" href="/?mode=login">← {t("Tornar a entrar")}</Link>
  </form>;
}
