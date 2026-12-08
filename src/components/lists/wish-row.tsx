"use client";

import Link from "next/link";
import { CalendarHeart, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { addGiftsToEvent, addGiftsToList, deleteWish } from "@/app/actions";
import { useLocale } from "@/components/i18n/locale-provider";

type Place = { id: string; name: string };

// One gift in "Tots els teus desitjos": where it is (events and wish lists), and the three
// things to do with it: add it somewhere else, edit it, or delete it everywhere.
export function WishRow({ wish, userId, inEvents, inLists, otherEvents, otherLists }: {
  wish: { id: string; name: string; price: string | null; imagePath: string | null };
  userId: string;
  inEvents: Place[];
  inLists: Place[];
  /** Events and wish lists where it could still be added */
  otherEvents: Place[];
  otherLists: Place[];
}) {
  const { t } = useLocale();
  const deleteQuestion = inEvents.length
    ? t("Vols esborrar «{name}» del tot? Sortirà de tots els esdeveniments i llistes on és, i se n’esborraran les reserves.").replace("{name}", wish.name)
    : t("Vols esborrar «{name}» del tot? Aquesta acció no es pot desfer.").replace("{name}", wish.name);
  const itemId = <input type="hidden" name="itemId" value={wish.id} />;

  return <li className="card wish-row">
    {wish.imagePath ? <img className="wish-thumb" src={wish.imagePath} alt="" /> : <span className="wish-thumb placeholder" aria-hidden>{wish.name.trim().charAt(0).toUpperCase()}</span>}
    <div className="wish-body">
      <div className="wish-head"><h3 className="wish-name">{wish.name}</h3>{wish.price && <span className="wish-price">{wish.price}</span>}</div>
      <ul className="wish-places" aria-label={t("On és")}>
        {inEvents.map((event) => <li key={event.id}><Link className="wish-place event" href={`/events/${event.id}/members/${userId}`}><CalendarHeart size={14} aria-hidden /> {event.name}</Link></li>)}
        {inLists.map((list) => <li key={list.id}><Link className="wish-place list" href={`/lists/${list.id}`}><ListChecks size={14} aria-hidden /> {list.name}</Link></li>)}
        {!inEvents.length && <li className="wish-place none">{t("Encara no és a cap esdeveniment")}</li>}
      </ul>
      <div className="wish-actions">
        {(otherEvents.length > 0 || otherLists.length > 0) && <details className="wish-add">
          <summary className="editbar-button"><Plus size={16} aria-hidden /> {t("Afegir a…")}</summary>
          <div className="wish-add-panel">
            {otherEvents.length > 0 && <form action={addGiftsToEvent} className="wish-add-form">{itemId}
              <label htmlFor={`event-${wish.id}`}>{t("A un esdeveniment")}</label>
              <div className="inline-form"><select id={`event-${wish.id}`} name="eventId" required defaultValue=""><option value="" disabled>{t("Tria un esdeveniment…")}</option>{otherEvents.map((event) => <option key={event.id} value={event.id}>{event.name}</option>)}</select>
                <button className="button button-primary button-small" type="submit">{t("Afegir")}</button></div>
            </form>}
            {otherLists.length > 0 && <form action={addGiftsToList} className="wish-add-form">{itemId}
              <label htmlFor={`list-${wish.id}`}>{t("A una llista de desitjos")}</label>
              <div className="inline-form"><select id={`list-${wish.id}`} name="listId" required defaultValue=""><option value="" disabled>{t("Tria una llista…")}</option>{otherLists.map((list) => <option key={list.id} value={list.id}>{list.name}</option>)}</select>
                <button className="button button-secondary button-small" type="submit">{t("Afegir")}</button></div>
            </form>}
          </div>
        </details>}
        <Link className="editbar-button" href={`/lists/wishes/${wish.id}/edit`}><Pencil size={16} aria-hidden /> {t("Editar")}</Link>
        <form action={deleteWish} onSubmit={(event) => { if (!window.confirm(deleteQuestion)) event.preventDefault(); }}>{itemId}
          <button className="editbar-button danger" type="submit"><Trash2 size={16} aria-hidden /> {t("Esborrar")}</button>
        </form>
      </div>
    </div>
  </li>;
}
