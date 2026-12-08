import Link from "next/link";
import { LanguageSwitcher } from "@/components/i18n/language-switcher";
import { MainNav } from "@/components/layout/main-nav";
import { SnowCap } from "@/components/layout/snow-cap";
import { UserMenu } from "@/components/layout/user-menu";
import styles from "./site-header.module.css";

// Signed in: brand, the two main sections and the account menu (which also holds the language).
// Signed out: brand and the language switcher, so a relative can pick their language before entering.
export function SiteHeader({ userName }: { userName?: string }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/" className={styles.brand}><span className={styles.brandMark}>w</span> wishy</Link>
        {userName && <MainNav />}
        <div className={styles.actions}>
          {userName ? <UserMenu name={userName} /> : <LanguageSwitcher />}
        </div>
      </div>
      <SnowCap className={styles.snow} />
    </header>
  );
}
