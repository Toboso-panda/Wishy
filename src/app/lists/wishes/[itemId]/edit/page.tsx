import { notFound } from "next/navigation";
import { ItemForm } from "@/components/items/item-form";
import { prisma } from "@/lib/db";
import { requireUser } from "@/lib/permissions";

// Edit one of my wishes from "Tots els teus desitjos" (the changes show everywhere it is)
export default async function EditWish({ params, searchParams }: { params: Promise<{ itemId: string }>; searchParams: Promise<{ error?: string }> }) {
  const [{ itemId }, { error }, user] = await Promise.all([params, searchParams, requireUser()]);
  const item = await prisma.item.findFirst({ where: { id: itemId, ownerId: user.id, isHiddenFromListOwner: false } });
  if (!item) notFound();
  return <ItemForm place={{ kind: "wish" }} item={item} error={error} />;
}
