# Content card surface

Use `AppCard` from `@/components/app-card` for a content card:

```tsx
<AppCard className={styles.lesson}>
  <h2>Lesson title</h2>
  {/* Existing feature controls/content */}
</AppCard>
```

The default element is `article`; `as="section"` and `as="div"` are supported.
Feature classes own spacing, layout and responsive behavior.
For an existing Next Link card, keep the Link and add `data-app-card=""`.
Do not add the surface to an ordinary button, input or feedback state.

Default cards retain the existing `--surface` background and `--line` border.
Use `<AppCard tone="accent">` only for an emerald surface.
Existing special markup may use `data-app-card="accent"`; Flashcard uses this.

The theme palette lives in `FE/src/app/card-surfaces.css`:
`--card-background`, `--card-border`, `--card-inset`, `--card-wave`.
The selector intentionally takes precedence over feature background/border colors,
so adjusting those tokens updates all participating cards.
Flashcard waves remain a dedicated illustration, not a default card decoration.
