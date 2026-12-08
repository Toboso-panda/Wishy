"use client";

import { useLocale } from "@/components/i18n/locale-provider";
import { LOCALES } from "@/lib/i18n/shared";
import styles from "./language-switcher.module.css";

// tone "dark": on the pine top bar. tone "light": on a white surface, such as the account menu.
export function LanguageSwitcher({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className={`${styles.pill}${tone === "light" ? ` ${styles.light}` : ""}`} role="group" aria-label={t("Idioma")}>
      {LOCALES.map((l) => (
        <button
          key={l}
          type="button"
          className={`${styles.option}${locale === l ? ` ${styles.active}` : ""}`}
          onClick={() => setLocale(l)}
          aria-pressed={locale === l}
        >
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
