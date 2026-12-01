# Effects playbook: the 20 "less AI-made" techniques, used with judgement

These effects make a site feel made by a person rather than generated. They also make a health
dashboard slow, noisy and hard to read if they are sprayed everywhere. HaalChaal has two
surfaces, and they get different budgets:

- **Dashboard** (Today, Trends, Alerts, Orders, Memories, Calls, Settings): read by a worried
  child, often on a phone. Budget: texture and motion that answer a user's action, plus **one**
  quiet moment per screen.
- **Demo landing page** (`/` for judges and the pitch): a story about voice, home and memory.
  Budget: the hero is **Aai's side table** (see below), plus one scroll effect, one transition and
  the memory strip. The rest of the page stays quiet.

Every effect must: respect `prefers-reduced-motion`, keep text contrast at 4.5:1, avoid layout
shift, and cost under about 30 KB gzip on product screens (shaders load lazily).

## The table

| #   | Effect                | Verdict                                | Where in HaalChaal                                                                                                                                    | Source                                                                                  |
| --- | --------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 1   | Grainy gradient       | Landing only                           | Hero background in neel and haldi, very low contrast, static on phones                                                                                | React Bits `Grainient`, Paper Shaders `GrainGradient`, `@hazeglow`                      |
| 2   | Pixel gradient        | Skip                                   | Reads as gaming or crypto; wrong tone for elder care                                                                                                  | React Bits `PixelCard` if ever needed                                                   |
| 3   | Mesh gradient         | Landing only, or skip                  | If used, behind the closing call to action at 10% opacity                                                                                             | Paper Shaders `MeshGradient`                                                            |
| 4   | Dithered images       | Landing, sparingly                     | Old family photographs in the "memories" section: dithered at rest, sharp on hover. Ties to the memory archive story.                                 | React Bits `Dither`, Paper Shaders `ImageDithering`, `@shaderscn/dithering-hero`        |
| 5   | Halftone              | Landing, sparingly                     | Alternative to 4 for one photo of a parent on the phone, like a newspaper print                                                                       | React Bits `HalftoneReveal`, `@shaderscn/halftone-hero`                                 |
| 6   | Paper texture         | **Use** (dashboard and landing)        | Already on the mood note (`paper-grain` utility). Use on notes, quotes and the memory archive pages.                                                  | Built in: `paper-grain` in `globals.css`; Paper Shaders `PaperTexture` for richer pages |
| 7   | Fluted glass          | Landing only                           | One frame over a phone screenshot of the call                                                                                                         | Paper Shaders `FlutedGlass`, `@shaderscn/fluted-glass-app-download`                     |
| 8   | Blur-in text          | **Use**, once per screen               | Today's headline sentence resolves from a soft blur on first load (300 ms)                                                                            | React Bits `BlurText`, Motion Primitives `text-effect` (preset blur)                    |
| 9   | Text scramble         | Landing only                           | "How are you?" cycling through हालचाल, कसं आहे, કેમ છો, How are you: shows the languages                                                                 | Motion Primitives `text-scramble`                                                       |
| 10  | Word-by-word reveal   | **Use**, carefully                     | The one-line call summary on Today, and stories in the memory archive, revealed word by word once                                                     | Motion Primitives `text-effect` (per="word")                                            |
| 11  | Parallax hero         | Landing only, light                    | Phone and family photo layers moving at two speeds; off on phones                                                                                     | Motion `useScroll` + `useTransform`                                                     |
| 12  | Stacking scroll cards | Landing only                           | "How a call goes": greeting, medicines, meals, memory, mood as stacked cards                                                                          | React Bits `ScrollStack`                                                                |
| 13  | Page transitions      | **Use**, subtle                        | 150 ms cross-fade between dashboard tabs; nothing that slides the whole page                                                                          | React Router `viewTransition` on `NavLink`, or Motion `AnimatePresence`                 |
| 14  | Logo marquee          | Landing only                           | Partners and stack: Sarvam, Wispr Flow, Holler, Oruk. Slow, pauses on hover                                                                           | Magic UI `marquee`, React Bits `LogoLoop`, Motion Primitives `infinite-slider`          |
| 15  | Spotlight cursor      | Landing only                           | A soft spotlight on the "Today" screenshot to show what the child sees                                                                                | Motion Primitives `spotlight`, Aceternity `card-spotlight`                              |
| 16  | Custom cursor         | Landing hero only, never a replacement | The real cursor is never hidden. Maya's guide pointer and a small "You" tag appear on the side table only, on a mouse, and never under reduced motion | Ours: `side-table/MayaGuide.tsx`, `YouTag.tsx`                                          |
| 17  | Fade-out logo footer  | Landing, optional                      | Large "HaalChaal" wordmark in Martel fading into the wall colour at the bottom                                                                        | CSS `mask-image: linear-gradient(...)`, no library                                      |
| 18  | Click sounds          | Opt-in only                            | A soft click on "Approve order" and "Call now" when the user turns sounds on in Settings                                                              | `@soundcn` click items, played only after a user gesture                                |
| 19  | Hover sounds          | Skip                                   | Annoying on a dashboard and impossible on phones                                                                                                      | -                                                                                       |
| 20  | Toggle sounds         | Opt-in only                            | Feature toggles in Settings (affirmations, mood remedies)                                                                                             | `@soundcn` toggle or switch items                                                       |

## Signature moments (pick these first)

1. **Today**: headline blur-in (8) and paper grain on the mood note (6). Nothing else moves.
2. **Memories**: paper texture (6) for every story page, words revealed once (10), and an old
   photograph dithered (4) that sharpens on hover.
3. **Landing**: Aai's side table hero (below), language scramble on "How are you?" (9), stacked
   call-flow cards (12), the drifting memory strip, wordmark footer (17).

## The landing hero: Aai's side table

The landing page's first screen is a block-printed still life of Aai's side table, in the spirit
of personal portfolio sites where every object on a desk tells part of a story. It is the one
place in the product allowed to be playful, because judges and families decide in the first ten
seconds whether HaalChaal feels like a letter from home or another SaaS console.

- Ten cut-out photographs of everyday objects (`features/landing/side-table/photos/`, WebP with
  transparency, about 490 KB in all), each a real button with a spoken label. They were generated
  with an image model in one matching style, on white, then cut out; none shows a person. Pressing one tells part of the story from the seed data: the pill box opens on
  today's compartment, the wedding photo and the modaks show her stories, the letter shows her
  message for Rohan, the strip shows the pending refill, the calendar flips to tomorrow's call.
- The phone opens the sample call. The wooden block re-stamps the name. The diya switches the hero
  to Rohan's evening in San Francisco (the hero takes the dark palette on its own).
- Maya's pointer walks the table once on a desktop, one short line per stop, then goes quiet.
  "Hide Maya's tour" turns it off. Touch screens and reduced motion never get it.
- The photographs never change colour; in the evening they dim a little. Text printed onto them
  (the calendar's date) uses the fixed `print-*` inks, never the theme tokens.
- Kalam (Indian Type Foundry, same foundry as Martel) is the only extra font, and only for the
  handwritten notes on the landing page.
- Lenis smooth scrolling runs on the landing page only, on a mouse, and never under reduced motion.

## Implementation rules

- Shader and canvas effects load lazily (`React.lazy` or dynamic `import()`), and render a static
  CSS fallback first.
- Pause animated backgrounds when off screen (`IntersectionObserver`) and when the tab is hidden.
- On phones (`max-width: 640px`) use the static version of every shader.
- Sound: off by default, a Settings toggle, volume at or below 0.3, never on page load.
- Wrap motion in `<MotionConfig reducedMotion="user">` at the app root.
