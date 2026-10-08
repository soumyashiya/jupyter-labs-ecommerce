# Homepage edits — 2026-10-07

Backup of everything changed in this session, so any of it can be undone later.

- `original/` — the **pre-change** version of each touched file, copied verbatim
  out of git (commit `d085bb0`, "updated-wholesale").
- `changes.patch` — a diff of the three files whose pre-change state is exactly
  what git had. Revert all three in one go with:

  ```sh
  git apply -R docs/revert/2026-10-07/changes.patch
  ```

  Or restore a single file by copying it back out of `original/`.

`BelowFold.tsx` and `content.ts` are **not** in the patch: both already had
uncommitted work in them before this session, so git's copy is not the right
baseline. Their edits are small and listed by hand below.

---

## 1 · How We Make It — redesigned (`src/components/sections/Craft.tsx`)

Rewritten from the two-column layout (pillar list left, parallax photo right,
floating "12 checks" glass card) into a horizontal card slider: heading and
prev/next arrows on one line, then an overflowing track of large cards —
process photo with the stat badge, three stadium-shaped stage cards, and two
supporting photographs.

Copy is unchanged throughout. The two extra photographs
(`precision-dosed-peptide-vials`, `inside-jupyter-labs-research-facility-3`)
were already in `public/images/`.

**Restore:** `original/Craft.tsx`

## 2 · `.rail-x` utility added (`src/index.css`)

New class in the `@layer components` block, right after `.container-x`. It
gives a full-bleed horizontal scroller the same left edge as `container-x`,
including the auto centring margin that appears past the 1600px cap — without
it the slider's first card sat ~156px left of the heading on wide screens.

Purely additive: nothing else in the file changed, and no other component uses
the class yet. Safe to leave in place even if the slider is reverted.

**Restore:** `original/index.css`

## 3 · Hero "Learn More" CTA repointed (`src/components/sections/Hero.tsx`)

```diff
- <CtaLink to="#about" variant="outline-light" className="hero-cta">
+ <CtaLink to="/about" variant="outline-light" className="hero-cta">
```

Needed because the `#about` band is now hidden (see §5) — the button would
otherwise scroll to nothing. Put it back to `#about` if that band returns.

**Restore:** `original/Hero.tsx`

---

## 4 · Sections hidden (`src/components/BelowFold.tsx`)

Three bands commented out. The section components themselves are untouched —
copies are in `original/` for reference. To restore any of them, uncomment both
its `import` line and its render line.

| Section | Component | Anchor | Note |
| --- | --- | --- | --- |
| The Jupyter Labs Standard | `Difference` | `#difference` | also re-add the Learn-menu link, §6 |
| Scrolling marquee band | `Marquee` | `#marquee` | nothing else referenced it |
| Our Mission · Since 2019 | `About` | `#about` | also repoint the hero CTA, §3 |

The original lines were:

```tsx
import Difference from './sections/Difference'
import Marquee from './sections/Marquee'
import About from './sections/About'
```

```tsx
<Difference />
<Craft />
<Marquee />
<About />
```

Each is now sitting directly above its replacement comment, so searching the
file for `HIDDEN` or `REMOVED` finds all six spots.

## 5 · Learn-menu link commented out (`src/lib/content.ts`, ~line 617)

Inside `NAV` → *Learn* → *The Science*. Removed because it pointed at the now
hidden `#difference` band. Original line:

```ts
{ label: 'The Jupyter Labs Standard', href: '#difference' },
```
