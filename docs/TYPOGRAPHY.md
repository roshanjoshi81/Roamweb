# Typography

## Font Stack

### Primary: Inter

```css
font-family: 'Inter', system-ui, -apple-system, sans-serif;
```

Used for all body text, headings, buttons, and UI elements. Self-hosted via `next/font` to eliminate layout shift.

### Display: Cal Sans (headings only)

```css
font-family: 'Cal Sans', 'Inter', system-ui, sans-serif;
```

Used for large display headings (hero, landing page titles). Falls back to Inter.

## Type Scale

Based on a modular scale with ratio 1.25 (major third).

| Token | Size | Line Height | Weight | Usage |
|---|---|---|---|---|
| `text-xs` | 0.75rem (12px) | 1rem (16px) | 400–500 | Captions, metadata |
| `text-sm` | 0.875rem (14px) | 1.25rem (20px) | 400–500 | Small text, badges |
| `text-base` | 1rem (16px) | 1.5rem (24px) | 400 | Body text |
| `text-lg` | 1.125rem (18px) | 1.75rem (28px) | 500 | Large body |
| `text-xl` | 1.25rem (20px) | 1.75rem (28px) | 600 | Subheadings |
| `text-2xl` | 1.5rem (24px) | 2rem (32px) | 600 | Section titles |
| `text-3xl` | 1.875rem (30px) | 2.25rem (36px) | 700 | Page headings |
| `text-4xl` | 2.25rem (36px) | 2.5rem (40px) | 700 | Large headings |
| `text-5xl` | 3rem (48px) | 1.1 | 700 | Hero headings |
| `text-6xl` | 3.75rem (60px) | 1.1 | 800 | Display (desktop only) |

## Usage Rules

### Headings
- All headings use `font-semibold` (600) or `font-bold` (700)
- Heading letter-spacing: `-0.02em` for sizes above `text-3xl`
- No all-caps headings

### Body
- Body text uses `font-normal` (400)
- Line height: `1.5` (relaxed) for readability
- Max width for body paragraphs: 65ch

### Buttons & Labels
- Use `font-medium` (500) or `font-semibold` (600)
- No uppercase transforms on buttons (unless badge/label)

### Numbers & Data
- Use `tabular-nums` for all numbers in tables, stats, points displays
- This prevents layout shift when numbers change

### Links
- `font-medium` weight
- Underline on hover only
- Brand color (orange-500) or inherit from context

## Responsive Type Scale

| Screen | Body | H1 | H2 | H3 |
|---|---|---|---|---|
| < 768px | text-base | text-3xl | text-2xl | text-xl |
| 768px+ | text-base | text-4xl | text-3xl | text-2xl |
| 1280px+ | text-lg | text-5xl | text-4xl | text-3xl |
| 1920px+ | text-lg | text-6xl | text-5xl | text-4xl |
