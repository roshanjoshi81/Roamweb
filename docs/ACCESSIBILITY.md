# Accessibility

## Standard

WCAG 2.1 AA minimum compliance target. AAA where practical.

## Checklist

### Perceivable
- [ ] All images have `alt` text (decorative images use `alt=""`)
- [ ] Color is never the sole indicator of meaning (status icons + text)
- [ ] Color contrast ratios meet AA (4.5:1 normal text, 3:1 large text)
- [ ] All content visible without horizontal scrolling at 375px width
- [ ] Dark mode maintains contrast ratios

### Operable
- [ ] All interactive elements reachable via keyboard (Tab, Shift+Tab, Enter, Escape)
- [ ] Visible focus indicators on all interactive elements
- [ ] No keyboard traps
- [ ] Touch targets at least 44x44px (mobile)
- [ ] Motion respects `prefers-reduced-motion`
- [ ] Timeouts allow extension (OTP, session expiry)

### Understandable
- [ ] All form inputs have associated labels
- [ ] Error messages are clear and specific
- [ ] Language set to `en` on `<html>` element
- [ ] Consistent navigation across pages
- [ ] Status messages announced by screen readers (aria-live regions)

### Robust
- [ ] Semantic HTML elements used (nav, main, section, article, aside)
- [ ] ARIA landmarks where semantic HTML insufficient
- [ ] Custom components have appropriate ARIA roles and properties
- [ ] Tested with screen readers (NVDA, VoiceOver)

## Implementation

### Focus Management
```typescript
// Modal component
<FocusTrap>
  <div role="dialog" aria-modal="true" aria-labelledby="modal-title">
    {/* focus trapped inside */}
  </div>
</FocusTrap>
```

### Skip Link
```tsx
// app/layout.tsx
<a href="#main-content" className="sr-only focus:not-sr-only">
  Skip to main content
</a>
```

### Live Regions
```tsx
<div aria-live="polite" aria-atomic="true">
  {notification && <p>{notification.message}</p>}
</div>
```

## Testing

- Automated: axe-core via Playwright on every page
- Manual: Keyboard navigation through all flows quarterly
- Screen reader: NVDA (Windows), VoiceOver (Mac) — tested before each release
- Color contrast: WebAIM contrast checker on all color combinations
