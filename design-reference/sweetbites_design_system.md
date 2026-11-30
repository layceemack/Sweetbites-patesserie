---
name: "Sweetbites Patisserie"
description: "A modern, editorial patisserie design system pairing deep Bordeaux berry, toasted caramel, and warm alabaster surfaces with high-contrast serif headlines."
---

## Overview

Sweetbites is a modern artisanal cake studio offering both ready-to-order signature cakes and bespoke occasion and wedding creations. The design system balances editorial patisserie warmth with sleek, distraction-free e-commerce and operational clarity for bakers and administrators.

The visual language leans into **Modern Editorial Minimalism**: generous alabaster whitespace, crisp typographic contrast between high-fashion Didone serifs and clean geometric sans-serifs, and rich Bordeaux and caramel accents that let cake photography take center stage.

## Colors

The palette is anchored in a deep **Bordeaux Berry** primary (`#51112C`) and **Toasted Caramel** secondary (`#8C4F10`), resting on warm **Alabaster** surfaces (`#FFF8F8`) with **Espresso Charcoal** ink (`#211A1C`). A muted **Pistachio Sage** tertiary (`#114B18`) supports subtle culinary and fulfillment status cues.

- **Primary (Bordeaux Berry):** Drives primary actions, active navigation states, and key brand moments.
- **Secondary (Toasted Caramel):** Highlights bespoke custom-order entry points, warmth accents, and tier badges.
- **Surface Hierarchy:** Uses warm tonal stepping (`surface-container-lowest` to `surface-container-highest`) to separate cards, cart summaries, and admin tables without heavy borders.

```yaml
colors:
  brand-bordeaux: "#6D2842"
  brand-caramel: "#B87333"
  success: "#19511E"
  on-success: "#FFFFFF"
  warning: "#8C4F10"
  on-warning: "#FFFFFF"
  light:
    primary: "#51112C"
    on-primary: "#FFFFFF"
    primary-container: "#6D2842"
    on-primary-container: "#ED91AE"
    secondary: "#8C4F10"
    on-secondary: "#FFFFFF"
    secondary-container: "#FDAD67"
    on-secondary-container: "#763F00"
    tertiary: "#003309"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#114B18"
    on-tertiary-container: "#7FBB7B"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F8"
    on-background: "#211A1C"
    surface: "#FFF8F8"
    surface-dim: "#E4D7D9"
    surface-bright: "#FFF8F8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FEF0F3"
    surface-container: "#F9EAED"
    surface-container-high: "#F3E5E7"
    surface-container-highest: "#EDDFE2"
    on-surface: "#211A1C"
    surface-variant: "#F4DDE1"
    on-surface-variant: "#534347"
    outline: "#857277"
    outline-variant: "#D7C1C6"
    inverse-surface: "#362E30"
    inverse-on-surface: "#FCEDF0"
    inverse-primary: "#FFB1C8"
  dark:
    primary: "#FFB1C8"
    on-primary: "#591832"
    primary-container: "#6D2842"
    on-primary-container: "#ED91AE"
    secondary: "#FFB77B"
    on-secondary: "#4D2700"
    secondary-container: "#7A4100"
    on-secondary-container: "#FFB270"
    tertiary: "#98D693"
    on-tertiary: "#00390B"
    tertiary-container: "#114B18"
    on-tertiary-container: "#7FBB7B"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#181214"
    on-background: "#EDDFE2"
    surface: "#181214"
    surface-dim: "#181214"
    surface-bright: "#3F3739"
    surface-container-lowest: "#130D0E"
    surface-container-low: "#211A1C"
    surface-container: "#251E20"
    surface-container-high: "#30282A"
    surface-container-highest: "#3B3335"
    on-surface: "#EDDFE2"
    surface-variant: "#534347"
    on-surface-variant: "#D7C1C6"
    outline: "#A08C90"
    outline-variant: "#534347"
    inverse-surface: "#EDDFE2"
    inverse-on-surface: "#362E30"
    inverse-primary: "#924660"
```

## Typography

**Libre Bodoni** brings editorial patisserie poise to display and headline levels, paired with **Afacad Flux** for crisp, modern UI controls and menu descriptions. **Red Hat Mono** handles order codes, quantities, and tabular pricing in the cart and admin dashboard.

```yaml
typography:
  display-lg:
    fontFamily: "Libre Bodoni"
    fontSize: 52px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Libre Bodoni"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Libre Bodoni"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Libre Bodoni"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Libre Bodoni"
    fontSize: 26px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Afacad Flux"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Afacad Flux"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Afacad Flux"
    fontSize: 17px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Afacad Flux"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Afacad Flux"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Afacad Flux"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a **12-column Fixed-Max-Width Grid** (`1280px` container) with generous `24px` gutters and `48px` section rhythm. Mobile layouts collapse cleanly to a **Fluid Single-Column Grid** with `16px` page margins. All spacing follows a strict `4px` / `8px` grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **Tonal Layers** and **Low-Contrast Outlines** rather than heavy drop shadows. Primary cards sit on `surface-container-lowest` (`#FFFFFF`) against `surface` (`#FFF8F8`), bordered by subtle `1px` `outline-variant` hairlines when needed. Sticky headers and floating summary bars use a subtle ambient shadow tinted with espresso charcoal (`0 8px 24px -8px rgba(33, 26, 28, 0.08)`).

## Shapes

The shape language pairs crisp editorial geometry with soft, approachable radii: `12px` (`md`) for cake cards and summary panels, `8px` (`DEFAULT`) for inputs and admin table containers, and `9999px` (`full`) for primary pill CTAs, flavor tags, and status badges.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is restrained and tactile. Hover and active state transitions on buttons and cake cards resolve in `150ms` using `ease-out`, while drawers, tabs, and filter transitions settle in `240ms` with an ease-out deceleration curve. Only `transform`, `opacity`, and color properties are animated.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 180ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Warm, culinary, and precise—never overly cutesy or jargon-heavy. Describe flavors with sensory clarity (e.g., "Valrhona dark ganache, roasted hazelnut praline").
- **Capitalisation:** Sentence case for UI labels, buttons, and table headers; Title Case for signature cake names and navigation links.
- **Button & Action Labels:** Verb-first outcomes (`Add to Bag`, `Book Custom Tasting`, `Mark Ready for Pickup`, `Proceed to Checkout`).
- **Numbers & Dates:** Currency formatted as `$XX.XX` with `tabular-nums`; pickup dates and baking slots formatted concisely (`Nov 30, 2:00 PM`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Stepper** → `@components/stepper.html` — `stepper-standard`, `stepper-invalid`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
