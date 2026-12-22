# Skillo visual reference PDF

`docs/skillo-ui-and-sparks-reference.pdf` is a design-only visual inventory. It shows current banner and UI patterns, the unapproved Home sketch, a tier guide on page 8, and all 201 named Streak Sparks across the 11 existing collections.

The catalog source is `index.html`, `main.tsx`, and `print.css`. The two screenshots and the Home sketch export in this folder are static captures from 22 December 2026. UI specimens contain illustrative copy and counts; they are not live account data or approvals.

To regenerate the PDF from the repository root:

1. Run `npm run dev -- --host 127.0.0.1`.
2. Run `node design/site-ui-reference/export.cjs` in another terminal.

The catalog is a separate Vite page and is not included in the production app bundle.
