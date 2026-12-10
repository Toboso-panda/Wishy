import type { Prisma } from "@prisma/client";

type Tx = Prisma.TransactionClient;

// A family profile (made by someone else for a person without an account) joins the real
// account of that person: memberships, gifts, wish lists and reservations move over, and
// the profile disappears. Used when the person opens the profile link and already has Wishy.
export async function mergeProfileInto(tx: Tx, profileId: string, userId: string) {
  // Events: the account takes the profile's place (if it was already there, it just stays)
  const memberships = await tx.eventMember.findMany({ where: { userId: profileId } });
  for (const membership of memberships) {
    const already = await tx.eventMember.findUnique({ where: { eventId_userId: { eventId: membership.eventId, userId } } });
    if (already) await tx.eventMember.delete({ where: { id: membership.id } });
    else await tx.eventMember.update({ where: { id: membership.id }, data: { userId } });
  }
  // With an account of their own, nobody manages them any more
  await tx.profileResponsibility.deleteMany({ where: { OR: [{ profileUserId: profileId }, { responsibleUserId: profileId }] } });
  await tx.event.updateMany({ where: { primaryListOwnerId: profileId }, data: { primaryListOwnerId: userId } });
  await tx.event.updateMany({ where: { ownerId: profileId }, data: { ownerId: userId } });

  // Gifts and wish lists
  await tx.item.updateMany({ where: { ownerId: profileId }, data: { ownerId: userId } });
  await tx.item.updateMany({ where: { createdBy: profileId }, data: { createdBy: userId } });
  await tx.wishList.updateMany({ where: { ownerId: profileId }, data: { ownerId: userId } });

  // Reservations the profile had made. If the account already takes part in the same gift,
  // the profile's place is dropped instead of counting the person twice.
  await tx.itemContribution.deleteMany({ where: { userId: profileId, eventItem: { OR: [{ reservedById: userId }, { contributions: { some: { userId } } }] } } });
  await tx.itemContribution.updateMany({ where: { userId: profileId }, data: { userId } });
  const organizedByProfile = await tx.eventItem.findMany({ where: { reservedById: profileId }, select: { id: true } });
  if (organizedByProfile.length) {
    const ids = organizedByProfile.map((entry) => entry.id);
    await tx.itemContribution.deleteMany({ where: { eventItemId: { in: ids }, userId } });
    await tx.eventItem.updateMany({ where: { id: { in: ids } }, data: { reservedById: userId } });
  }

  // Nobody reserves their own gifts: if the account had reserved one of the profile's gifts, it is undone
  await tx.itemContribution.deleteMany({ where: { userId, eventItem: { item: { ownerId: userId } } } });
  const ownReserved = await tx.eventItem.findMany({ where: { reservedById: userId, item: { ownerId: userId } }, select: { id: true } });
  if (ownReserved.length) {
    const ids = ownReserved.map((entry) => entry.id);
    await tx.itemContribution.deleteMany({ where: { eventItemId: { in: ids } } });
    await tx.eventItem.updateMany({ where: { id: { in: ids } }, data: { reservedById: null, reservedAt: null, reservationMode: "NONE", helpersNeeded: null } });
  }

  await tx.user.delete({ where: { id: profileId } });
}

// Whoever manages a profile can't swallow it into their own account by opening its link
export async function managesProfile(tx: Tx, profileId: string, userId: string) {
  return (await tx.profileResponsibility.count({ where: { profileUserId: profileId, responsibleUserId: userId } })) > 0;
}
