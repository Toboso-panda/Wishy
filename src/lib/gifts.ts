import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { removeImage } from "@/lib/uploads";

type Tx = Prisma.TransactionClient;

// A person's own wishes (visible to them, not a family profile's) stay in "Tots els teus desitjos"
// until they delete them there. Other gifts (surprises added by someone else, gifts of family
// profiles) live while they are in some list or event; when they are in none, they are deleted
// with their photo. Returns the photos to delete once the transaction has committed.
export const KEPT_AS_WISH = { isHiddenFromListOwner: false, owner: { isManagedProfile: false } } satisfies Prisma.ItemWhereInput;
export async function deleteOrphanItems(tx: Tx, itemIds: string[]) {
  if (!itemIds.length) return [];
  const orphans = await tx.item.findMany({
    where: { id: { in: [...new Set(itemIds)] }, listEntries: { none: {} }, eventEntries: { none: {} }, NOT: KEPT_AS_WISH },
    select: { id: true, imagePath: true },
  });
  if (orphans.length) await tx.item.deleteMany({ where: { id: { in: orphans.map((item) => item.id) } } });
  return orphans.map((item) => item.imagePath);
}

// Takes gifts out of an event (their reservations and contributions go with them).
// The gifts themselves stay in their owner's wishes (see deleteOrphanItems).
export async function removeEventEntries(tx: Tx, where: Prisma.EventItemWhereInput) {
  const entries = await tx.eventItem.findMany({ where, select: { id: true, itemId: true } });
  if (!entries.length) return [];
  await tx.eventItem.deleteMany({ where: { id: { in: entries.map((entry) => entry.id) } } });
  return deleteOrphanItems(tx, entries.map((entry) => entry.itemId));
}

// Everything a person owns (used when a family profile without an account is deleted).
export async function deleteAllItemsOf(tx: Tx, ownerId: string) {
  const items = await tx.item.findMany({ where: { ownerId }, select: { id: true, imagePath: true } });
  if (items.length) await tx.item.deleteMany({ where: { id: { in: items.map((item) => item.id) } } });
  return items.map((item) => item.imagePath);
}

export async function removeImages(paths: (string | null | undefined)[]) {
  await Promise.all(paths.map((path) => removeImage(path ?? null)));
}

// Gifts (by id) that someone has already reserved in another event. The same gift can be in
// several events: once it is reserved in one, the others show it as unavailable.
export async function reservedInOtherEvents(eventId: string, itemIds: string[]) {
  if (!itemIds.length) return new Set<string>();
  const entries = await prisma.eventItem.findMany({
    where: { itemId: { in: itemIds }, eventId: { not: eventId }, reservedById: { not: null } },
    select: { itemId: true },
  });
  return new Set(entries.map((entry) => entry.itemId));
}
