import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

// Only the hash of a reset token is stored
export const hashResetToken = (token: string) => createHash("sha256").update(token).digest("hex");

// The link from the email: a valid, unused, unexpired token
export async function findPasswordReset(token: string) {
  if (!/^[a-f0-9]{64}$/.test(token)) return null;
  const reset = await prisma.passwordReset.findUnique({ where: { tokenHash: hashResetToken(token) }, include: { user: { select: { id: true, name: true, email: true } } } });
  return reset && !reset.usedAt && reset.expiresAt > new Date() ? reset : null;
}
