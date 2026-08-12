# Design — オリジナルビンゴメーカー

A locked design system for this app. Every page redesign reads this file before
emitting code. Do not regenerate per page — extend or amend this file when the
system needs to grow.

## Genre
playful (party / game-night — loud but composed)

## Macrostructure family
- Marketing pages: Marquee Hero (H1 word-led + strip marquee + typographic CTAs)
- App pages: Workbench (slab header + single working surface, no marketing enrichment)

## Theme
Carnival · Drop 03 · Diner Sign (cream + cherry + navy — bingo-hall Americana)

- `--color-paper`   oklch(95% 0.035 90)
- `--color-paper-2` oklch(91% 0.042 88)
- `--color-paper-3` oklch(86% 0.050 85)
- `--color-ink`     oklch(16% 0.04 30)
- `--color-ink-2`   oklch(28% 0.05 30)
- `--color-muted`   oklch(45% 0.04 35)
- `--color-rule`    oklch(30% 0.16 250)
- `--color-accent`  oklch(60% 0.22 25)   /* cherry */
- `--color-accent-2` oklch(30% 0.16 250) /* navy */
- `--color-accent-ink` oklch(95% 0.035 90)
- `--color-focus`   oklch(30% 0.16 250)

## Typography
- Display: Big Shoulders Display, weight 800, style normal, tracked uppercase on posters
- Body: DM Sans, weight 400–700
- Label / mono: JetBrains Mono, weight 500, all-caps tracking
- Display tracking: 0.02–0.06em on posters
- Type scale anchor: `--text-marquee` = clamp(4.5rem, 14vw + 1rem, 11rem)

## Spacing
4-point named scale in `globals.css`. Pages must use named tokens (`var(--space-md)`), never raw one-offs when adding new rules.

## Motion
- Easings: `--ease-out: cubic-bezier(0.16, 1, 0.3, 1)`
- Reveal: fade + short Y slide on landing only
- Reduced-motion: opacity-only / animation none
- Hard-offset shadows on interactive surfaces (no soft pink glow)

## Microinteractions stance
- Silent success when the bingo card itself updates
- Hover: translateY(-1px) OR shadow deepen — never both with scale
- Focus: instant outline, no fade-in
- No emoji-as-icon decoration

## CTA voice
- Primary CTA: solid navy fill, cream ink, 2px ink border, hard offset shadow, 0 radius preference → 4px max
- Secondary CTA: paper fill, cherry text, 2px cherry border, hard offset
- Shape: square-ish slabs, not pills

## Per-page allowances
- Marketing (`/`): marquee, poster display type, hard rules, duo-tone blocks
- App pages (`/create`, `/room/*`): workbench only — function carries the page; no floating blobs or rays

## What pages MUST share
- Wordmark: 「オリジナルビンゴ」in display face
- Cherry + navy duo-tone accent system (≤ ~5% solid accent fill per viewport on app pages)
- Display + body + label fonts
- Hard-offset shadow language and 2px rules
- Square-corner CTAs

## What pages MAY differ on
- Marketing may use marquee + poster hero
- App pages may use denser workbench rhythm

## Hallmark stamp
genre: playful · theme: Carnival Diner Sign · nav: N7 · footer: Ft8 · marketing macro: Marquee Hero · app macro: Workbench
