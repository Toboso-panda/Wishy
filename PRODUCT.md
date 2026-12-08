# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

Used mostly as mobile web: people open it from a link on their phone. Desktop must keep working.

## Users

A family, of every age. That includes older relatives and people who rarely use apps, who must be able to manage alone without someone explaining. Most visits are on a phone, often opened from an invitation link shared in a chat.

- **People keeping their own list:** each person creates and maintains their own wish list, and adds it to events.
- **Guests of an event:** open the event, browse other people's lists and reserve gifts, alone or shared with others.
- **Organizers and caretakers:** create the event, invite with a link, and manage profiles without an account (for example, children) on behalf of someone else.

## Product Purpose

Wishy is a self-hosted family gift list app for Reis, birthdays, weddings and other family occasions. It runs on a family NAS (LAN or Tailscale/reverse proxy). It is not a public SaaS.

The family counts it a success when:

1. **The surprise holds.** A recipient never sees what has been reserved for them, nor surprise gifts that others added to their list.
2. **Anyone can join and act unaided.** Someone opening the link for the first time understands what to do: join, find a list, add a gift, reserve one.
3. **Shared gifts are easy.** Several people can chip in on one gift, or ask for help, without needing to coordinate outside the app.

Avoiding duplicate gifts (clear taken/free state) is the core mechanism underneath all three.

## Positioning

A private, self-hosted family tool rather than a store or social wishlist. There are no retailers, no accounts beyond the family, and no ads. Its gift model is built around family reality: surprise mode, managed profiles for children with caretakers, and shared or "needs help" reservations.

## Operating Context

- Access comes through an event invitation link (`/join/[token]`) or a profile claim link (`/claim/[token]`), usually shared by chat.
- Gifts belong to a person, not to an event. The same gift can sit in several personal lists (`/lists`) and be sent into several events (`/lists/send`, `/events/[id]/import`).
- Events use either one list per member or a single shared list. Roles are OWNER, ADMIN and MEMBER; a member can manage all lists.
- Reservations: a gift can be taken, shared by several contributors, or marked as needing help, with a target number of people.
- Managed profiles (no account) have one or more caretakers, with optional visibility of the profile's list. They can be claimed later.
- Gifts carry name, description, link, optional image upload, price, priority, category and notes. Essentials can be starred and reordered.

## Capabilities and Constraints

- Stack: Next.js 15 App Router, React 19, Prisma + PostgreSQL, Tailwind 4 alongside hand-written global CSS. Deployed with Docker on a NAS.
- Out of scope by original spec: payments, email notifications, OAuth, password recovery, social profiles, advanced PWA, secret Santa.
- **UI vocabulary (keeps the data model, hides its complexity):**
  - `Event` → **esdeveniment** (evento).
  - A person's display inside an event → **la teva llista** / **la llista de [nom]**. "Llista" alone always means this.
  - `WishList` → **llista de desitjos**, grouped under **Els meus desitjos** (Mis deseos), which is private.
  - Every gift a person owns appears in **Els meus desitjos → Tots els desitjos**, with chips for the events and wish lists it is in. Wish lists are optional groups; there is no automatic default list.
  - A person's own wishes are never deleted as a side effect: "Treure" from an event or wish list only takes it out of there. Deleting for good happens only from "Tots els desitjos". Surprises added by others and gifts of family profiles still disappear when they are in no list or event.
  - The simple path never requires understanding wish lists: home shows each event with "＋ Afegir regal". Reuse is offered inside the event ("Afegir dels meus desitjos").
- **Fork of `Toboso-panda/Wishy`.** Changes must stay small, scoped and easy to upstream: no wholesale rewrites or restructurings of the codebase.

## Brand Commitments

- Name: **Wishy**.
- **Bilingual, Catalan and Spanish.** Catalan is the default and the source language: UI strings are written in Catalan and translated through `src/lib/i18n/dictionary.ts`. Every new or changed string needs both languages.
- **Christmas theme is part of the identity:** the snow cap on the header and the festive layer in `src/app/christmas.css` must be kept.
- Voice: warm, plain, familial ("Regals pensats amb estima", "Què vols fer?"). It speaks directly to the person and avoids jargon.

## Evidence on Hand

- No testimonials, usage metrics or press. Do not invent any.
- Real content is the family's own gifts and events in the local dev database. Placeholder or demo content must not be presented as real.

## Product Principles

1. **The surprise is sacred.** Never leak reservation state or surprise gifts to the recipient, in any view, copy or edge case.
2. **Obvious on a phone, first time.** Every screen must make the next action clear to someone who has never used it and may not be comfortable with apps.
3. **Say it in plain family words.** Labels explain consequences (who sees what, what happens if I reserve), not system concepts.
4. **Sharing a gift is as easy as taking one.**
5. **Small, upstreamable steps.** Improve within the existing code instead of replacing it.

## Accessibility & Inclusion

- Older and less tech-confident users: generous tap targets, readable text sizes, clear contrast, and no reliance on hover or hidden gestures.
- Mobile-first layouts that still work on desktop.
- Both languages must fit: Spanish strings run longer than Catalan in places, so layouts must not break.
