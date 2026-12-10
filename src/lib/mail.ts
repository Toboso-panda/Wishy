import nodemailer, { type Transporter } from "nodemailer";

// Email through a Gmail account (or any SMTP server). Configured with environment variables:
//   SMTP_USER  the Gmail address that sends the emails
//   SMTP_PASS  an "app password" of that account (not its normal password)
//   SMTP_HOST / SMTP_PORT  optional, Gmail by default
//   MAIL_FROM  optional, "Wishy <SMTP_USER>" by default
//   APP_URL    the public address of Wishy, used in the links (https://…)
export function mailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS && (process.env.APP_URL || process.env.NODE_ENV !== "production"));
}

// Public address for links in emails. Never taken from the request: a forged Host header
// would otherwise send reset links pointing to someone else's site.
export function appUrl() {
  const url = process.env.APP_URL?.replace(/\/+$/, "");
  if (url) return url;
  if (process.env.NODE_ENV === "production") throw new Error("Falta APP_URL (l’adreça pública de Wishy) per poder enviar enllaços per correu.");
  return `http://localhost:${process.env.PORT || 3000}`;
}

let transport: Transporter | undefined;
export async function sendMail(to: string, subject: string, text: string, html: string) {
  if (!mailConfigured()) {
    // In development, without email configured, the message goes to the console
    if (process.env.NODE_ENV !== "production") { console.info(`[mail] To: ${to}\nSubject: ${subject}\n\n${text}`); return; }
    throw new Error("El correu no està configurat (SMTP_USER i SMTP_PASS).");
  }
  const port = Number(process.env.SMTP_PORT || 465);
  transport ??= nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com", port, secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({ from: process.env.MAIL_FROM || `Wishy <${process.env.SMTP_USER}>`, to, subject, text, html });
}

export function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" })[char]!);
}
