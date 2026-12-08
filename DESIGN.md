---
name: Wishy
description: Family gift lists, calm and roomy, dressed for the season.
colors:
  pine: "#1b4d3a"
  pine-deep: "#143726"
  berry: "#a8261f"
  berry-deep: "#7c1913"
  gold: "#c9962e"
  gold-bright: "#eecf83"
  gold-pale: "#f4d98d"
  ink: "#23342a"
  heading-ink: "#1c4230"
  muted: "#5e6f62"
  frosted-paper: "#eaf2ea"
  card: "#ffffff"
  line: "#d6e1d4"
  field-stroke: "#b8c9ba"
  mint-tint: "#e3efe5"
  status-available: "#1d5c3f"
  status-available-bg: "#e2f0e4"
  status-help: "#7a5a10"
  status-help-bg: "#f6e7ba"
  status-shared: "#6b4f9e"
  status-shared-bg: "#ece6f8"
typography:
  display:
    fontFamily: "Fraunces, Georgia, 'Times New Roman', serif"
    fontSize: "clamp(40px, 6vw, 58px)"
    fontWeight: 500
    lineHeight: 1.07
    letterSpacing: "-0.02em"
    fontVariation: "'SOFT' 100"
  headline:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "28px"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Fraunces, Georgia, serif"
    fontSize: "23px"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
  lead:
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.7
  label:
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 700
    lineHeight: 1.4
  eyebrow:
    fontFamily: "Nunito, ui-sans-serif, system-ui, sans-serif"
    fontSize: "11px"
    fontWeight: 800
    letterSpacing: "0.11em"
rounded:
  control: "12px"
  field: "11px"
  panel: "14px"
  card: "20px"
  feature: "24px"
  pill: "999px"
spacing:
  gutter: "24px"
  stack: "17px"
  card-pad: "24px"
  section: "38px"
  page-max: "1080px"
components:
  button-primary:
    backgroundColor: "{colors.berry}"
    textColor: "{colors.card}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.mint-tint}"
    textColor: "{colors.pine}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
    height: "48px"
  button-outline:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px 18px"
    height: "48px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "12px 14px"
    height: "48px"
  card:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad}"
  status-available:
    backgroundColor: "{colors.status-available-bg}"
    textColor: "{colors.status-available}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
  status-reserved:
    backgroundColor: "{colors.berry}"
    textColor: "{colors.card}"
    rounded: "{rounded.pill}"
    padding: "6px 10px"
---

# Design System: Wishy

## Overview

**Creative North Star: "The Seasonal Wrapping"**

Wishy is a calm, roomy family table with seasonal dressing on top. The base is what stays all year: soft serif headings, a friendly rounded sans, white cards on a pale paper ground, large controls with plenty of space, and status colors that say at a glance what is free, taken or shared. The season is a layer on top of it. Right now that layer is Christmas: pine green, berry red, gold, snow on the top bar, falling flakes, the candy-cane stripe on the welcome card and the red "W" seal.

The season has to come off cleanly. When Christmas ends, swapping the seasonal layer for another one (or a neutral one) should take a theme file and a few tokens, not a hunt through components. Ambition shows as warmth and clarity, never as decoration that competes with the job: finding a list, adding a gift, reserving one.

Everything is sized for a phone in the hand of someone who doesn't use many apps. Controls are big and quiet, text is readable without zooming, and nothing depends on hover.

**Key Characteristics:**
- Two layers: a year-round base (`globals.css`) and a swappable seasonal skin (currently `christmas.css`).
- Big, calm, tappable controls (48px minimum height) with generous spacing.
- Warm serif display (Fraunces, SOFT axis) over a rounded sans body (Nunito).
- White cards on frosted paper, soft green-tinted shadows.
- Status is carried by colored pills: available, reserved, needs help, shared.

## Colors

A wintry palette of deep pine, berry red and gold over frosted paper. Its role-structure (one strong action color, one dark brand color, a warm highlight, neutrals) is what persists from season to season. The hues belong to the season.

### Primary
- **Berry Red** (berry): the action color. It is used for primary buttons, the active tab, eyebrows, the reserved status and the selected radio card. Its deep variant (berry-deep) is the pressed edge under the primary button and the logout/danger text.

### Secondary
- **Deep Pine** (pine, pine-deep): brand and structure. It is used for the top bar, the "Les meves llistes" home card, headings ink (heading-ink) and secondary button text.

### Tertiary
- **Gilded Gold** (gold, gold-bright, gold-pale): warm highlights. It is used for the essentials label, the avatar, the call-to-action on the dark pine card, shared-gift progress and the eyebrow on dark headers. Use it sparingly.

### Neutral
- **Frosted Paper** (frosted-paper): page background.
- **Snow Card** (card): every card, field and dialog surface.
- **Pine Ink** (ink): body text. **Sage Muted** (muted): secondary text, help and meta.
- **Frost Line** (line) for card borders and dividers; **Field Stroke** (field-stroke) for input and outline-button borders.
- **Mint Tint** (mint-tint): secondary button and quiet panels.

### Status
- **Available** (status-available on status-available-bg), **Needs help** (status-help on status-help-bg), **Shared** (status-shared on status-shared-bg), and **Reserved** (white on berry). Reserved is the only filled, high-contrast pill, because "taken" is the one state that must never be missed.

### Named Rules
**The Semantic Token Rule.** Components refer to roles (`--berry`, `--pine`, `--line`), never to raw hex. A new season changes the values behind the roles. Note: the legacy `--green` / `--green-dark` / `--green-pale` / `--coral` variables from `globals.css` are recoloured by the Christmas layer (`--green` is actually berry red today). Don't use those names in new code.

**The Surprise Is Never A Color Rule.** Reservation state is shown only where the viewer is allowed to see it. No colour, badge, count or progress bar may hint at it on the recipient's own view.

## Typography

**Display Font:** Fraunces (with Georgia, Times New Roman), using the `SOFT` axis at 100 and optical size.
**Body Font:** Nunito (with ui-sans-serif, system-ui).

**Character:** A soft, rounded serif with a handwritten-card warmth, paired with a friendly rounded sans that stays legible at small sizes on cheap phone screens.

### Hierarchy
- **Display** (500, clamp(40px, 6vw, 58px), 1.07): page titles: welcome, event name, list owner.
- **Headline** (500, 26–28px, 1.2): section headings ("Els teus esdeveniments", "Com funciona").
- **Title** (500, 23px, 1.2, Fraunces): gift names on item cards, event card titles, home action titles (30px).
- **Lead** (400, 17px, 1.7): intro paragraphs under titles, capped near 560–650px.
- **Body** (400, 16px, 1.55): all running text. Inputs are 16px too, so iOS doesn't zoom.
- **Label** (700, 15px): field labels, button text, member names.
- **Eyebrow** (800, 11px, 0.11em tracking, uppercase, berry, ❄ prefix): small kicker above titles.

### Named Rules
**The Readable Floor Rule.** Nothing a user must read to act goes below 14px; help text and meta sit at 14px, body at 16px. The 11px eyebrow is decorative framing only and never carries information that isn't repeated elsewhere.

## Layout

A single centred column, `min(100% - 48px, 1080px)` wide, with 48px top and 76px bottom page padding. Forms sit in a narrower card (max 560px) in the centre. Grids of event and member cards use `repeat(auto-fill, minmax(220px, 1fr))` with 14px gaps. Item cards are a fixed square image (188px) beside the content, with the reserve panel spanning the full width below.

Breakpoints are 760px (tighter gutters, stacked headers) and 600–640px (phone: 66px top bar, the user name hides behind the avatar, home actions shrink). Section rhythm is about 38px between sections, 17px between form fields, and 24px inside cards.

**The One Column Rule.** Wishy has no sidebar, ever. Navigation lives in the top area or inline in the page; content always gets the full width of the column.

## Elevation & Depth

The base is soft and lifted. Cards float slightly on a diffuse green-tinted ambient shadow, hover adds a lift and a warm tint, and the primary button is tactile with a pressed bottom edge. Depth is never structural. Grouping comes from borders, tinted panels and spacing.

### Shadow Vocabulary
- **Ambient card** (`box-shadow: 0 10px 30px rgba(23, 54, 38, .09)`): every resting card.
- **Card hover** (`box-shadow: 0 12px 32px rgba(168, 38, 31, .1)`, border `#d8ab9f`, `translateY(-2px)`): event and member cards.
- **Primary press edge** (`inset 0 1px 0 rgba(255,255,255,.25), 0 2px 0 #7c1913, 0 8px 18px rgba(168,38,31,.22)`): primary button; it collapses to a 1px edge on `:active`.
- **Top bar** (`0 6px 18px rgba(20, 55, 38, .25)`): the header only.
- **Menu / dialog** (`0 14px 34px rgba(20, 50, 36, .2)`): floating menus and the notice dialog.

## Shapes

Gently rounded everywhere, with radius growing with size: 10–12px on controls and fields, 14px on inner panels (reserve panel, notes), 18–20px on cards, and 22–24px on the event header and home action cards. Pills (999px) are reserved for status badges, chips, the language switcher and "go" affordances. Dashed borders mean "empty or yet to fill" (empty state, empty member card, invite box).

## Components

### Buttons
Big, calm and obviously pressable.
- **Shape:** 12px radius, 48px minimum height, 12px × 18px padding, 15px bold label, optional leading icon with 8px gap.
- **Primary:** berry gradient with a pressed bottom edge (see Elevation). Hover brightens it, and active pushes it down 1px.
- **Secondary:** pine text on mint tint. **Outline:** ink on white with the field stroke. **Danger:** deep berry on blush (`#fdeae6`).
- **Small:** 34px height for in-card tools only; never for the main action of a screen.
- **Focus:** 3px gold-tinted outline on `:focus-visible` for every button and link.

### Status pills
Rounded pills (6px × 10px, 13px bold) that carry gift state: available, reserved, help, shared, inactive and elsewhere. Reserved and elsewhere are filled berry with white text. The others are tinted.

### Cards / Containers
- **Corner Style:** 20px. **Background:** white. **Border:** 1px frost line. **Shadow:** ambient card.
- **Item card:** square image or serif-initial placeholder on the left, title and tags on the right, reserve panel across the bottom on a pale mint panel (`#f5f9f4`).
- **Event header:** a dark pine panel with gold eyebrow and white title.

### Inputs / Fields
- **Style:** white, 1px field stroke, 11px radius, 48px tall, 16px text, label above at 15px bold, help below at 14px muted.
- **Focus:** border shifts and a 3px gold-tinted ring.
- **Choice:** radio cards (bordered boxes with a title and explanation). The selected one gets a berry border and a blush fill.

### Navigation
- **Top bar:** a full-width pine gradient bar with a dotted snow texture and an irregular snow cap SVG along its lower edge. Signed in, it holds the brand ("W" seal + wordmark), the two main sections as labelled tabs ("Esdeveniments" and "Les meves llistes", each with an icon) and the account menu. The current section is a white pill with pine text (`aria-current="page"`); the others are white text that tints on hover. Tabs are 44px tall.
- **Phone and tablet (≤760px):** brand and account on the first row; below them, the two sections fill the width as equal tabs inside a darker pill track. Sections are never hidden behind a menu.
- **Account menu:** avatar (+ name above 640px). It opens to show who is signed in, the language (CA/ES, pine for the chosen one) and logout.
- **Signed out:** brand and the CA/ES switcher on the bar, so a relative can choose the language before entering.
- **In page:** a back link (15px muted, berry on hover) at the top of inner pages. The home page offers two big action cards for the main jobs.

### Signature: Snow
The snow cap on the header and the falling-flake layer (`body::before/::after`) are the Christmas signature. Both belong to the seasonal layer only. Falling snow honours `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** keep structure and usability in the base (`globals.css`) and seasonal colour, texture and ornament in the season file, so a season can be swapped without touching components.
- **Do** keep every primary control at least 48px tall and every input at 16px text.
- **Do** use the status pills for gift state, with reserved as the only filled berry pill.
- **Do** write every visible string in Catalan and add its Spanish entry, and check that layouts survive the longer Spanish text.
- **Do** honour `prefers-reduced-motion` for every animation, including snow.

### Don't:
- **Don't** add a sidebar.
- **Don't** let falling snow run constantly over content. It should be a brief flurry on arrival (and at most an occasional short return), never a permanent layer over text.
- **Don't** put information in text smaller than 14px.
- **Don't** use the legacy `--green*` / `--coral` names in new code; they no longer mean green or coral.
- **Don't** add hover-only affordances; every action must be visible and tappable on a phone.
