"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarHeart, Gift } from "lucide-react";
import { useLocale } from "@/components/i18n/locale-provider";
import styles from "./site-header.module.css";

// The two places everything in Wishy lives: family events and your own wishes.
// Always visible (also on phones), so nobody has to hunt for them in a menu.
const SECTIONS = [
  { href: "/", label: "Esdeveniments", icon: CalendarHeart, matches: (path: string) => path === "/" || path.startsWith("/events") },
  { href: "/lists", label: "Els meus desitjos", icon: Gift, matches: (path: string) => path.startsWith("/lists") },
];

export function MainNav() {
  const { t } = useLocale();
  const pathname = usePathname() ?? "/";
  return (
    <nav className={styles.nav} aria-label={t("Navegació principal")}>
      {SECTIONS.map(({ href, label, icon: Icon, matches }) => {
        const current = matches(pathname);
        return (
          <Link key={href} href={href} className={styles.navLink} aria-current={current ? "page" : undefined}>
            <Icon size={18} strokeWidth={2} aria-hidden />
            {t(label)}
          </Link>
        );
      })}
    </nav>
  );
}
