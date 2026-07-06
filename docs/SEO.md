# SEO Strategy

## Meta Strategy

### Primary Keywords
- Find friends in Kathmandu
- Meet new people Nepal
- Social app Kathmandu
- Make friends near me
- Spontaneous hangout app

### Secondary Keywords
- Real friendship app
- Campus friends Nepal
- Meet people Pulchowk
- Lonely in Kathmandu

## Page Metadata

### Landing Page
```typescript
{
  title: 'Roam — Find Real Friends, Right Now, Near You',
  description: 'The app that connects verified real people near you who are free right now. No swiping. No romance. Just real friendships in Kathmandu.',
  openGraph: {
    title: 'Roam — Real Friendships Start Here',
    description: 'Meet verified real people near you who want to hang out right now.',
    url: 'https://roam.com.np',
    siteName: 'Roam',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Roam — Real Friendships Start Here',
    description: 'Meet verified real people near you who want to hang out right now.',
  },
}
```

### Per-Page Strategy
| Page | Title Template | Key Focus |
|---|---|---|
| `/` | Default | Brand, value proposition |
| `/login` | Login — Roam | Conversion |
| `/register` | Sign Up — Roam | Conversion |
| `/safety` | Safety — Roam | Trust, authority |
| `/help` | Help Center — Roam | Support, FAQ |

## Structured Data

### Organization
```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "Roam",
  "url": "https://roam.com.np",
  "description": "Real-time friendship discovery platform for Kathmandu",
  "foundingDate": "2026",
  "address": { "@type": "PostalAddress", "addressLocality": "Kathmandu", "addressCountry": "NP" }
}
```

### WebApplication
```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Roam",
  "operatingSystem": "Web, Android, iOS",
  "applicationCategory": "SocialNetworking",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "NPR" }
}
```

## Technical SEO

- Dynamic sitemap at `/sitemap.ts` (or `/sitemap.xml`)
- `robots.txt` allowing all crawlers
- Canonical URLs on all pages
- `next/og` for dynamic OG images
- Performance ≥ 90 on Lighthouse (critical for SEO ranking)
- Mobile-first indexing ready (responsive design)

## Content Strategy

- Blog posts about "How to make friends in Kathmandu" (Phase 2)
- User success stories (with permission)
- Safety tips and guides
- Campus-specific landing pages (pulchowk.roam.com.np, tu.roam.com.np)
