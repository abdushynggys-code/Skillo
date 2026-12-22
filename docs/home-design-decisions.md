# Home dashboard design decisions

Status: **implementation authorized on 2026-12-22**. The user requested the latest Home layout and Spark reveal on the real site, and authorized publication. Earlier sketches remain editable references.

## Current site and references

- The current `src/pages/HomePage.tsx` shows a welcome heading and a simple entry panel linking to My Path and Practice.
- Earlier Home revisions in Git used `GameProgress`, which combined `Streaker` artwork, player level and XP progress, coins linked to the shop, and fame when earned. Revision 3 uses this repository history as its streak reference.
- The supplied screenshot and older Home improvement brief describe a streak banner, a prominent lesson card, Daily Thought, and Daily Question. These are treated as design input, not as evidence that those widgets exist on the current Home page.
- The editable desktop and mobile sketches are in `design/home-sketch/`. Revision 6 adds an editable desktop and mobile Spark unlock concept below the Home frames while preserving the layout feedback from revision 4. Feedback can be shared as a downloaded JSON sketch or PNG.

## Approved decisions

- Implement the revision 6 Home structure on the real site: streak banner with equipped Spark art and XP, compact lesson card with its action high in the card and no lesson progress bar, and Daily Thought plus Daily Question.
- On mobile, show Daily Question before Daily Thought.
- Daily Thought uses a clear empty state until a real content feed exists; do not invent an author or claim the content is sourced.
- Show a smaller celebration when XP opens a Spark tier, and a stronger celebration when a student purchases a specific Spark. A purchased Spark is equipped by the existing server action.
- Visual direction: calm learning surfaces and playful Spark rewards, suitable for a broad age range.

## Initial suggestions for review

| Area | Desktop sketch | Mobile sketch | Status |
| --- | --- | --- | --- |
| Streak | Wide banner below the greeting | Compact tap sized widget | Suggested; placement and content open |
| Lesson | Compact card below streak; no lesson progress bar | Compact card with full width action; no lesson progress bar | User requested removal and tighter spacing; other details open |
| Daily Thought | Lower card alongside Daily Question | Separate card after Daily Question | User requested mobile order; card details open |
| Daily Question | Lower card alongside Daily Thought | First daily card after the lesson | User requested mobile order; answer and view display open |
| Navigation | Existing site style represented schematically | Compact mobile navigation represented schematically | Suggested; exact placement open |

## Visual direction to review

- Palette is a rough interpretation of current Skillo blue, pale surfaces, and warm streak accent. Exact colors are undecided.
- Revision 2 uses the repository's Inter variable font, a simpler type hierarchy, and shorter interface copy. Revision 3 adds the older Home progress strip's XP and coin placements beside Streak Spark artwork. The board's Spark preview can switch between the existing Seed and Hearth icon shapes. Revision 4 gives the flame a gentle lift and glow and the seed a gentle sway, with motion disabled when reduced motion is requested. The student's actual equipped Spark and final treatment remain undecided.
- Card size, spacing, corner radius, and final illustration treatment are undecided.
- The user prefers a balance of calm learning screens and playful Spark rewards for a premium feel. This is a requested visual direction for future sketches, not approval of the current layout or final motion treatment.
- Revision 5 makes the lesson cards quieter with white surfaces and a blue accent, and lets the streak Spark carry the warmer, playful emphasis. It preserves the earlier button placement, mobile card order, lesson progress removal, and streak XP. This is a new suggestion awaiting review.
- The user wants a broad age range without a childish look, and selected unlocking a new Spark as the most special reward moment. Revision 6 sketches a focused Hearth reveal using the existing First flame art, a short one-time lift/glow/starlight animation, and clear Equip Spark / Keep current Spark choices. The preview can switch to Garden's First sprout for comparison. The unlock timing, words, visual treatment, and action behavior remain suggestions, not approved product behavior.
- The sketches are wireframes. Lesson text, streak count, and progress are illustrative labels, not live or verified student data.

## Interaction expectations to decide before implementation

- Whether and how the streak widget opens details or rewards.
- Which lesson appears, and what the lesson action should open for new and returning students.
- Whether Daily Thought opens anything.
- How students answer Daily Question, and whether actual unique view counts are available.
- Empty, loading, completed, and unavailable states for each widget.

## Requested changes and feedback log

| Date | User request or annotation | Decision |
| --- | --- | --- |
| 2026-12-22 | Create a separate collaborative Home design board; do not implement the redesign. | Board created; layout approval pending. |
| 2026-12-22 | Annotated PNG: improve generic text and typography; bring back recognizable streak imagery and animation. | Revision 2 uses Skillo's Inter font, concise copy, and an animated Spark motif in the sketch. Exact visual treatment awaits approval. |
| 2026-12-22 | Clarified desktop lesson markup: move the primary button higher in the card. | Reflected in revision 2; not final layout approval. |
| 2026-12-22 | Clarified mobile daily markup: swap Daily Thought and Daily Question. | Reflected in revision 2; not final layout approval. |
| 2026-12-22 | Clarified streak markup: bring back both equipped Spark artwork and the earlier Home progress strip, especially XP. | Reflected in revision 3, with XP and coin balance locations on desktop and mobile. Counts and balances remain illustrative placeholders; not final approval. |
| 2026-12-22 | Second annotated PNG crosses out lesson progress indicators on desktop and mobile and asks to remove the extra space after removing the bar. The arrow at the streak Spark was clarified as a request to improve animations. | Revision 4 removes lesson progress text and bars, shortens both lesson cards, pulls daily cards upward, and keeps the Spark art and streak XP. It also adds gentle flame lift and glow plus seed sway to the sketch preview, with reduced motion support. No layout or motion direction has final approval. |
| 2026-12-22 | Asked for a whole-site PDF of banners, UI elements, and every Streak Spark, and chose a premium direction balancing calm learning screens with playful Spark rewards. | Created `docs/skillo-ui-and-sparks-reference.pdf` as a visual inventory. The preferred direction will guide the next sketch; it does not approve the current layout. |
| 2026-12-22 | Asked where the remaining tiers were, citing flame, garden, and space themes. | Added a tier guide on page 8 of the PDF and labeled all 11 existing collections with page numbers. The collection pages contain all 201 named Spark artworks from the repository. No missing tiers were found or invented. |
| 2026-12-22 | Asked for a premium feel that would appeal to a child, then clarified that the audience is broad and the new Spark unlock should feel most special. | Revision 6 adds a separate editable unlock concept below the Home sketches, with restrained reveal motion and reduced-motion support. It leaves layout approval and actual unlock rules open. |
| 2026-12-22 | Explicitly requested that the approved Home design be implemented on the real site and published. Clarified Home plus Spark reveals; Daily Thought empty state; smaller tier reveal and stronger purchase reveal. | Implemented in the isolated `feat/home-dashboard-and-sparks` branch. Publication and live verification are tracked in the handoff. |

## How to use the board

From `EnglishBoost/`, run `npm run dev -- --host 127.0.0.1`, then open `http://127.0.0.1:5173/design/home-sketch/`. The board is a standalone Vite HTML page. It does not import the application, use its routes, or access Supabase. Browser local storage saves edits automatically. On narrow screens the board opens focused on the mobile Home sketch, with visible Desktop, Mobile, Unlock, Both, Pan, and zoom controls. Use **Focus Spark unlock** or **Unlock** to view and replay the new reward concept. Previous saved drafts (revisions 1–5) remain in their earlier browser storage keys; download buttons appear when they exist. Double click a Spark on the board to switch its art preview. Use **Download sketch** for a shareable editable JSON file or **Export PNG** for an image. The whole-site PDF at `docs/skillo-ui-and-sparks-reference.pdf` includes a tier guide on page 8 and shows the earlier Home revision 5 as a snapshot.
