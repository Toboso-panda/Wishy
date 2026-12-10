"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { createSession } from "@/lib/session";
import { hashPassword } from "@/lib/password";
import { appUrl, escapeHtml, mailConfigured, sendMail } from "@/lib/mail";
import { getLocale } from "@/lib/i18n";
import { findPasswordReset, hashResetToken as hash } from "@/lib/password-reset";
import { translate } from "@/lib/i18n/dictionary";

// "He oblidat la contrasenya": an email with a link that works once, for one hour.
const VALID_FOR_MS = 60 * 60 * 1000;
const RESEND_AFTER_MS = 2 * 60 * 1000;
const fail = (path: string, message: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}error=${encodeURIComponent(message)}`);

export async function requestPasswordReset(data: FormData) {
  const email = String(data.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) fail("/forgot", "Introdueix un correu vàlid.");
  if (!mailConfigured() && process.env.NODE_ENV === "production") fail("/forgot", "Ara mateix Wishy no pot enviar correus. Demana ajuda a qui gestiona Wishy.");

  // The answer is the same whether the account exists or not: nobody can use this page
  // to find out who has Wishy.
  const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, passwordHash: true, isManagedProfile: true } });
  if (user?.passwordHash && !user.isManagedProfile) {
    const recent = await prisma.passwordReset.count({ where: { userId: user.id, createdAt: { gt: new Date(Date.now() - RESEND_AFTER_MS) } } });
    if (!recent) {
      const token = randomBytes(32).toString("hex");
      await prisma.passwordReset.create({ data: { userId: user.id, tokenHash: hash(token), expiresAt: new Date(Date.now() + VALID_FOR_MS) } });
      const locale = await getLocale();
      const t = (s: string) => translate(locale, s);
      const link = `${appUrl()}/reset/${token}`;
      const greeting = t("Hola, {name}:").replace("{name}", user.name);
      const body = t("Algú (esperem que tu) ha demanat canviar la contrasenya del teu compte de Wishy. Obre aquest enllaç per triar-ne una de nova. Funciona una sola vegada i caduca d’aquí a una hora.");
      const ignore = t("Si no has estat tu, no cal que facis res: la contrasenya no canviarà.");
      const subject = t("Canvia la contrasenya de Wishy");
      // Sent in the background so the page answers just as fast when the account doesn't exist
      void sendMail(email, subject, `${greeting}\n\n${body}\n\n${link}\n\n${ignore}`,
        `<p>${escapeHtml(greeting)}</p><p>${escapeHtml(body)}</p><p><a href="${link}" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#1c4230;color:#fff;text-decoration:none;font-weight:bold">${escapeHtml(t("Triar una contrasenya nova"))}</a></p><p style="color:#666;font-size:13px">${escapeHtml(link)}</p><p>${escapeHtml(ignore)}</p>`)
        .catch((error) => console.error("[mail] No s’ha pogut enviar el correu de recuperació:", error));
    }
  }
  redirect(`/forgot?sent=${encodeURIComponent(email)}`);
}

export async function resetPassword(data: FormData) {
  const token = String(data.get("token") ?? "");
  const password = String(data.get("password") ?? "");
  const formPath = `/reset/${encodeURIComponent(token)}`;
  const reset = await findPasswordReset(token);
  if (!reset) redirect(formPath);
  if (password.length < 8 || password.length > 128) fail(formPath, "La contrasenya ha de tenir entre 8 i 128 caràcters.");
  if (password !== String(data.get("confirmPassword") ?? "")) fail(formPath, "Les contrasenyes no coincideixen.");
  const passwordHash = await hashPassword(password);
  const { userId } = reset!;
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    // This link is spent, and any other pending link for the account stops working
    prisma.passwordReset.updateMany({ where: { userId, usedAt: null }, data: { usedAt: new Date() } }),
  ]);
  await createSession(userId);
  redirect("/?passwordChanged=1");
}
