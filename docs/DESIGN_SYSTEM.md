# Design System

## Design Principles

1. **Minimal and intentional** — Every element earns its place. Nothing is decorative.
2. **Fast** — No layout shift. Skeleton loaders on all async content.
3. **Responsive** — Mobile-first. Tested at 375px, 768px, 1280px, 1920px.
4. **Dark mode** — System-preference detected by default with manual toggle.
5. **Accessible** — WCAG 2.1 AA minimum. Keyboard navigable. Screen reader friendly.

## Spacing

Based on a 4px grid system, expressed as TailwindCSS spacing tokens.

| Token | Pixels | Usage |
|---|---|---|
| `1` | 4px | Micro spacing |
| `2` | 8px | Tight elements |
| `3` | 12px | Small gaps |
| `4` | 16px | Standard padding |
| `5` | 20px | Medium gaps |
| `6` | 24px | Section padding |
| `8` | 32px | Large gaps |
| `10` | 40px | Section margins |
| `12` | 48px | Page padding |
| `16` | 64px | Major sections |
| `20` | 80px | Page sections |
| `24` | 96px | Full page padding |

## Breakpoints

| Name | Width | Target |
|---|---|---|
| `sm` | 375px | Mobile |
| `md` | 768px | Tablet |
| `lg` | 1024px | Small desktop |
| `xl` | 1280px | Standard desktop |
| `2xl` | 1920px | Large desktop |

## Grid System

- **Mobile**: 4-column grid
- **Tablet**: 8-column grid
- **Desktop**: 12-column grid

Column gutters are 16px on mobile, 24px on desktop.

## Motion Principles

- Duration: 150ms (micro) to 400ms (macro)
- Easing: `cubic-bezier(0.16, 1, 0.3, 1)` for enter, `cubic-bezier(0.4, 0, 0.2, 1)` for exit
- `prefers-reduced-motion` must be respected — reduce to 0ms duration
- Motion must carry meaning — never decorative

### Animation Types

| Use Case | Duration | Easing |
|---|---|---|
| Page transitions | 300ms | ease-in-out |
| Modal enter | 200ms | ease-out |
| Modal exit | 150ms | ease-in |
| List item stagger | 50ms delay each | — |
| Hover states | 150ms | ease |
| Skeleton shimmer | 1.5s loop | linear |

## Shadows

| Token | Light | Dark |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(0,0,0,0.05)` | `0 1px 2px rgba(0,0,0,0.3)` |
| `shadow-md` | `0 4px 6px rgba(0,0,0,0.07)` | `0 4px 6px rgba(0,0,0,0.4)` |
| `shadow-lg` | `0 10px 15px rgba(0,0,0,0.1)` | `0 10px 15px rgba(0,0,0,0.5)` |
| `shadow-xl` | `0 20px 25px rgba(0,0,0,0.12)` | `0 20px 25px rgba(0,0,0,0.6)` |

## Border Radius

| Token | Value | Usage |
|---|---|---|
| `rounded-sm` | 4px | Cards, inputs |
| `rounded-md` | 8px | Buttons, modals |
| `rounded-lg` | 12px | Large cards |
| `rounded-xl` | 16px | Profile images |
| `rounded-full` | 9999px | Avatars, badges |

## Components

All components use shadcn/ui as base, customized with the Roam design tokens. See [COMPONENT_LIBRARY.md](./COMPONENT_LIBRARY.md) for full inventory.
