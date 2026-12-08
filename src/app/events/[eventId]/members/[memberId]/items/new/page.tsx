import { notFound } from "next/navigation";
import { ItemForm } from "@/components/items/item-form";
import { requireItemEditor } from "@/lib/permissions";

export default async function NewItem({ params, searchParams }: { params: Promise<{ eventId: string; memberId: string }>; searchParams: Promise<{ error?: string }> }) {
  const { eventId, memberId } = await params;
  const [{ error }, context] = await Promise.all([searchParams, requireItemEditor(eventId, memberId)]);
  if (context.event.listMode === "SINGLE_LIST" && context.event.primaryListOwnerId !== memberId) notFound();
  // On my own display the new gift is also kept in my wishes (see createItem)
  return <ItemForm place={{ kind: "event", eventId, ownerId: memberId }} savesToWishes={context.ownList} error={error} />;
}
