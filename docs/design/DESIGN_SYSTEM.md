# HaalChaal design system

The tokens live in `apps/web/src/styles/globals.css`. This file explains them and the rules
around them. Agents must read this before any UI work.

## Who we design for

The reader is a son or daughter in San Francisco, Dubai or Bengaluru. They open the dashboard
on a phone between meetings, often worried. The first question is always "Is Aai all right
today?" The answer must be readable in three seconds. Everything else is secondary.

Design brief in one line: **a letter from home, not a hospital monitor and not a SaaS console.**

## Palette: the colours of an Indian home

| Token                 | Light                 | Use                                                                                                    |
| --------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `wall`                | `#e6eee9`             | Page background. Pale limewash of a Thane flat.                                                        |
| `paper`               | `#fbfaf6`             | Surfaces that hold content: notes, the pill box, popovers.                                             |
| `ink` / `ink-soft`    | `#1e2b2f` / `#4b5a5e` | Text and secondary text. Never pure black.                                                             |
| `line`                | `#c9d6cf`             | Borders and dividers.                                                                                  |
| `neel`                | `#2b3f7a`             | Indigo of block print. Brand, primary buttons, links, focus.                                           |
| `tulsi`               | `#2f7350`             | "All is well": medicine taken, call answered.                                                          |
| `haldi` / `haldi-ink` | `#d99a1e` / `#7f5300` | "Have a look": diet flag, unclear answer, pending order. Fill with `haldi`, write text in `haldi-ink`. |
| `sindoor`             | `#b8382a`             | Urgent only: missed medicine, emergency, missed call.                                                  |

Each meaning colour has a `-soft` partner for backgrounds (`bg-tulsi-soft text-tulsi`).
Dark mode swaps every value; components never need `dark:` classes for colour.

Rules:

- Colour carries meaning. If something is not fine, attention or urgent, it is neel, ink or line.
- Never rely on colour alone. Pair it with an icon or a word ("Taken", "Missed").
- No gradients as decoration. Texture comes from paper grain (see the effects playbook).

## Type

| Role                                 | Font                             | Notes                                                                 |
| ------------------------------------ | -------------------------------- | --------------------------------------------------------------------- |
| Headings, the daily headline, quotes | **Martel** (Indian Type Foundry) | Serif with a Devanagari companion. Weights 400 and 700.               |
| Everything else                      | **Mukta** (Ek Type)              | Humanist sans built for Devanagari and Latin together. 400, 500, 600. |

The landing page adds **Kalam** (also Indian Type Foundry) for handwritten notes only: Maya's
speech bubbles, the notes pinned beside the side-table objects and the memory strip. Never in the
dashboard.

Both fonts render Marathi and Hindi properly, so a quote like "Rohan ko bolo Diwali pe ghar aana"
or a Devanagari name sits naturally next to English. Gujarati, Tamil and other scripts fall back
to Noto; add Mukta Vaani (Gujarati) or Mukta Malar (Tamil) when those languages go live.

Scale (rem): 0.875 small, 1.0625 body (17px), 1.25 section heading, 1.5, 2, 2.6 page headline.
Body never below 16px. Line length under 75 characters (`max-w-prose`, `max-w-[24ch]` for headlines).
Sentence case everywhere. No all-caps labels.

## Space and shape

- Spacing uses Tailwind's 4px scale. Inside a component: 2, 3, 4, 5. Between sections: 8 or 10.
- Radius: `rounded-md` for controls, `rounded-lg` for compartments, `rounded-xl` for notes.
  Not everything gets the same radius; size follows hierarchy.
- Shadows are rare. The pill box uses an inset shadow because it is a container you look into.

## Layout

- Desktop: narrow left rail (name of the parent, navigation), content column up to `max-w-6xl`.
- Phone: rail becomes a horizontal scroll of tabs on top. Content is one column.
- Each screen has one focal element. On Today it is the headline sentence and the pill box.
  Other screens choose theirs (Trends: the mood line; Alerts: the newest open alert).
- Left-aligned text. Centre only empty states.

## Copy

- Talk about the parent the way the child would: "Aai took her morning tablets."
- Say what happened, then what to do: "She did not pick up today's call. Maya will try again at 8:30."
- Scores are trends, not diagnoses, and the screen says so wherever a score appears.
- No technical words: say "mood", not "sentiment score"; "Maya", not "the agent" or "AI".
- Buttons are verbs that say exactly what happens: "Call Aai now", "Approve order", "Mark resolved".

## Accessibility floor

Contrast 4.5:1 for text, visible focus ring (`outline-ring`), tap targets 44px, semantic landmarks,
`aria-live` for things that change on their own (call in progress, order countdown), and every
animation disabled under `prefers-reduced-motion`.
