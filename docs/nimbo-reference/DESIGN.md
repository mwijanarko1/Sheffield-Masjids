---
version: alpha
name: Nimbo Travel homepage reference
description: >-
  An app landing page with a grainy blue sky, oversized white type,
  a central phone preview, and compact translucent controls.
colors:
  primary: "#082F49"
  on-primary: "#FFFFFF"
  primary-container: "#0369A1"
  surface-light: "#EEF8FE"
  surface-card-alt: "#0B3A59"
  on-hero-secondary: "rgba(255,255,255,0.82)"
  glass-store: "rgba(255,255,255,0.12)"
typography:
  hero-desktop:
    fontFamily: Khand
    fontSize: 88px
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: 0em
  hero-mobile:
    fontFamily: Khand
    fontSize: 36px
    fontWeight: 700
    lineHeight: 0.95
    letterSpacing: 0em
  section-desktop:
    fontFamily: Khand
    fontSize: 56px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: 0em
  section-mobile:
    fontFamily: Khand
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: 0em
  body-hero:
    fontFamily: Hind
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.45
    letterSpacing: 0em
spacing:
  store-icon-gap: 8px
  feature-card-gap: 24px
  feature-card-padding: 36px
  hero-desktop-gutter: 44px
rounded:
  store-badge: 14px
  feature-card: 40px
  pill: 999px
---

## Overview

Reference: [Nimbo Travel](https://nimbotravels.framer.website/). The tokens above come from the rendered homepage at 1280 × 800 and 390 × 844. They describe Nimbo, not the final Masjidly theme. The MEI glass notes below come from its local source, not a browser test.

Nimbo sells one app with one large phone preview. Above the phone are a small status chip, a two-line desktop headline, short supporting copy, and paired store links. The grainy blue sky gives the translucent controls a backdrop. The page moves through dark feature cards, a brighter blue feature section, and a pale explanatory section before repeating the install links.

## Colors

- Use deep navy `#082F49` for the hero base and some opaque feature cards. Use `#0B3A59` for an alternate card without leaving the navy family.
- Use white for headings and 82% white for hero body text. Preserve contrast over the brightest parts of the sky with a dark tint.
- Use `#0369A1` for the brighter feature section and `#EEF8FE` for the pale section. On the pale section, reverse to navy text and use blue for the eyebrow label.

## Typography

- **Primary: [Khand](https://www.fontshare.com/fonts/khand) Bold (700).** All headings and oversized display text: hero, section headings, counts, city names, the brand name in the navigation and footer, and the footer wordmark. Do not tighten its tracking. It is already condensed.
- **Secondary: [Hind](https://www.fontshare.com/fonts/hind) Regular (400).** Body text, navigation, buttons, tables, and times. Use Hind 500 to 700 for emphasis and 300 for large light numerals.
- Both load through `next/font` in `src/lib/fonts.ts`, so they are self-hosted. Use `--font-heading-local` and `--font-sans-local`, or the `font-heading` and `font-sans` utilities.
- The one exception is the inside of the phone mockups. They picture the app, so they stay in Gill Sans.

## Layout

- On desktop, put the brand on the left, the navigation links in the center, and the CTA on the right (see Components). Center a hero heading up to about 900 px wide and keep the supporting paragraph around 600 px wide.
- On the phone, replace desktop links with a compact dark navigation bar with logo and menu trigger. Keep the store links together above the narrower phone preview. The hero's desktop proof line is absent in the mobile capture.
- Use the phone preview as the transition into the product story. Follow it with an editorial feature grid that mixes product visuals, short descriptions, and a proof card. Give the explanatory section one clear task with a numbered sequence.
- The source CSS declares mobile styles below 810 px and tablet styles between 810 and 1200 px. Only the desktop and phone layouts were visually checked.

### Masjidly sky background

This is a Masjidly preference and overrides Nimbo's separately colored page sections.

- Put one sky behind the whole home page, through to the footer. Sections have no background of their own and no hard edges between them. The hero fades into the shared sky, and content sits directly on it.
- Crossfade the sky as the visitor scrolls, following the prayer day: Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha. Use the gradients from the app's Modern theme (`MASJIDLY_MODERN_SKIES` in `src/lib/masjidly-theme.ts`). The section crossing the middle of the screen picks the sky.
- Pressing a prayer letter (F S D A M I) crossfades the sky to that prayer, as on the app's home screen.
- Switch text that sits directly on the sky between white and near-black to keep contrast. With reduced motion, shorten the crossfade.

### Masjidly section variety

This is a Masjidly preference and overrides Nimbo's feature card grid. Do not put every section in a card. Give each section its own kind of composition so the page stays modern as it scrolls:

- Counts: oversized numbers, with mosque names drifting past as the visitor scrolls.
- Every phone mockup shares one status bar and home bar. App screens sit on the app's prayer sky, with the prayer picker phone as the reference. Home screen and lock screen phones use the iPhone-style wallpaper (`public/masjidly/wallpaper.svg`), never a plain sky. No app screenshots.
- Prayer picker: the prayers beside the phone.
- Mosque tabs: a phone with the live app home screen beside the copy. The hero, prayer picker, and mosque tabs phones are the same size (310px) and look identical. Visitors switch, close, and add mosque tabs on the phone. It starts with two tabs so **+** has a mosque to open.
- Monthly timetable: an open typographic table beside a tilted phone showing the app's timetable screen. The mosque name above the table is a searchable liquid glass dropdown that changes both the table and the phone.
- Compare: two upright phones side by side, each under a short heading, showing the app's Compare screen in its **Masjids** and **By time** modes.
- Widgets: two phones leaning apart.
- Prayer Focus: a very large headline beside the phone. The phone scrolls a feed that looks like Instagram Reels (pictures, like and comment rail, captions, tab bar), never blank colour blocks, before the prayer shield drops over it. Accounts are made up. The shield takes the prayer's sky, icon, and name, matching the section around it (Maghrib), never a fixed dark blue.
- Around the world: the headline and the totals for mosques, cities, and countries, three steps on a line, then every country with its mosque count and busiest cities. The site is worldwide, so never show a list that is only UK cities.
- FAQ: just before Download, the heading on the left and an open accordion with hairlines on the right. Each row has a liquid glass plus button. Questions live in `faqs.tsx`, shared with `/faq`.
- Download: no frame or card. A giant headline, one line of copy, liquid glass store buttons, and a web link, centered on the night sky, then three phones fanned out below (timetable, home, lock screen).

## Elevation & Depth

- **Nimbo.** The hero store badges use a 12% white tint and `backdrop-filter: blur(16px)`. Badges in the closing section use solid white. Build the scene behind the phone with grain, sky tint, and a soft halo. Reserve deeper shadows for product visuals rather than applying them to all cards.
- **MEI.** In the local `MEI-website` checkout at `75bf164`, `src/components/HeroSection.tsx:60` and `src/components/CtaSection.tsx:40` use `LiquidGlassButton`. In `src/components/ui/liquid-glass-button.tsx:85`, the glass is layered behind the label. An SVG `feTurbulence` and `feDisplacementMap` distort the backdrop-blur layer. A soft outer glow and opposing inset highlights give the rim depth. This is not the separate `@ybouane/liquidglass` WebGL hook in `src/lib/use-liquid-glass.ts:20`. No use of that hook was found outside its own source file.
- **Masjidly direction.** Use [`@ybouane/liquidglass`](https://github.com/ybouane/liquidglass/tree/59af227) for actual WebGL refraction on the homepage store links. Keep Nimbo's restrained blur and tint, with subtle color fringing, rim highlights, and a soft shadow. Tune `blurAmount`, `refraction`, `chromAberration`, `edgeHighlight`, and `specular` against the Masjidly sky. Keep `floating` off so controls cannot be dragged. MEI's SVG treatment is a separate visual reference, not the implementation to port.
- **Navigation on every page.** Modeled on the Pareto Education site (`pareto-website`, `src/components/SiteNav.tsx`). At the top of the page the logo, links, and **Get the app** sit wide and bare on the sky. Once the page scrolls, they draw in to one liquid glass capsule: tint, light blur, and a bright rim, plus an SVG displacement lens in Chromium (`liquid-lens.ts`). It must read as glass, not a flat pill. On the home page it follows the sky: clear with white labels at night, light with dark labels by day.
- **Every button.** All buttons are liquid glass, including store links, search, pickers, and the controls on the app screens. Use the shared `.liquid-glass` class in `src/app/globals.css`: dark glass with a white label, and clear white glass with a dark label for the chosen option. Text links, switches, and dropdown rows are not buttons. The prayer letter picker (F S D A M I) on the prayer times screen is the exception: plain letters as in the app, with the unselected ones faded.
- **Integration.** Use one small hero root. Make the glass targets direct children and put the sky in a sibling inside that root. The library samples the root's children, not the root's background. Render real links with a contrast-safe CSS tint and blur first. Load the library on the client after fonts are ready, initialize with `LiquidGlass.init({ root, glassElements, defaults })`, and use JSON `data-config` for per-element overrides. Replace the CSS blur only after initialization succeeds. Keep the fallback when WebGL is unavailable or initialization fails. Destroy the instance on unmount, including if initialization resolves late.
- **Rendering cost.** Start with a static, same-origin sky image. Avoid `data-dynamic` and video in the capture root. Use `markChanged(element)` for occasional visual updates the library cannot detect. Keep prayer data and the web lookup outside the WebGL root.

## Shapes

- Use full capsules for the navigation and the status chip. Use 14 px corners for Nimbo's rectangular store badges and 40 px corners on large feature cards. MEI's large CTA calls use 12 px corners.
- Keep the hero rail, store badges, and larger content cards distinct. Do not give everything the same capsule shape.

## Components

| Component | Reference pattern | Masjidly adaptation |
| --- | --- | --- |
| Navigation | Left brand, centered floating links, right CTA. Compact menu on mobile. | One shared bar that stays fixed: bare at the top, a single glass capsule once scrolled, never separate pills. Links are Hind 600. Keep **Prayer times** reachable from the main navigation. The **Get the app** CTA is liquid glass, not solid, and opens a dropdown with **iOS** (App Store) and **Android** (Google Play). The mobile menu opens a panel the full width of the bar. |
| Hero and install actions | Small status chip, large promise, brief description, paired store links, and one device. | Two columns on desktop: left-aligned headline, description, store links, and **Find my mosque** on the left, and a real Masjidly screenshot on the right with the whole phone visible on the first screen. On mobile they stack and the phone comes last. No status chip above the headline. |
| Feature sections | Large opaque dark cards with one visual and short copy per capability. | No card grid (see Masjidly section variety). Show dated adhan and iqamah from a real mosque, then demonstrate verified app features. Keep the timetable readable. |
| Closing CTA | Repeat the store links with solid buttons on a photographic background. | Repeat store links as liquid glass, not solid, after users understand the app. No photograph panel: show three fanned phones on the shared night sky. Preserve the option to continue on the web. |
| Footer | Brand and link columns. | Open layout on the Isha sky, no cards: a large tagline beside the link columns, a full-width **Masjidly** wordmark, then a bottom bar with legal links and **Made by @mikhailbuilds** linking to mikhailwijanarko.com. |

## Do's and Don'ts

- **Plain gradient skies.** No blobs, clouds, orbs, or light streaks in any background. `public/masjidly/sky-fajr.webp` is a clean gradient.
- **No focus styles, anywhere.** Never add a focus ring, outline, glow, or focus border to any element, including inputs, buttons, links, and dropdowns. The rule at the end of `src/app/globals.css` turns them all off. Do not override it.
- Borrow composition and depth, not Nimbo's assets, brand colors as mandates, review counts, or travel copy. Apply the layout to the prayer-time sky and use actual Masjidly app imagery.
- Keep headings, install links, and mosque browse links as HTML. Follow the [redesign and SEO plan](../masjidly-redesign-seo-plan.md) for indexable routes and web lookup requirements.
- Keep the injected canvas decorative. Links and labels must work without it. Verify refraction with WebGL on and the CSS fallback with WebGL off. Check contrast and reduced motion in both cases. Check mobile Safari, Chromium, and a low-end phone for scroll and tap responsiveness before shipping.
- Do not copy the reference's small tap targets or stack multiple blur layers over prayer rows. Keep install CTAs and the web lookup usable before the phone image or decorative effects load.
