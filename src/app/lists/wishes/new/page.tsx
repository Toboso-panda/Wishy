import { ItemForm } from "@/components/items/item-form";
import { requireUser } from "@/lib/permissions";

// A new wish that isn't in any list or event yet
export default async function NewWish({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [{ error }] = await Promise.all([searchParams, requireUser()]);
  return <ItemForm place={{ kind: "wish" }} error={error} />;
}
