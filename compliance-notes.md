# Accessibility compliance notes

## 1. Project
- Project: MedMasters Collaborative home page redesign
- Files covered: `index.html` (new home page).
- Date: December 12, 2026

## 2. WCAG version and level
WCAG 2.2, level AA met. AAA contrast met for all body text.

| Criterion | Level reached | Notes |
|---|---|---|
| 1.1.1 Non-text content | AA | Photo has alt text. Logo SVGs are hidden from screen readers, and their links have accessible names. Decorative big numbers are aria-hidden. The arc graphic has a title. |
| 1.3.1 Info and relationships | AA | Landmarks: header, nav (main and "ways to work"), main, sections with headings, footer. One h1, h2 per section, h3 inside. |
| 1.4.3 / 1.4.6 Contrast | AAA for body text | See table below. |
| 1.4.10 Reflow | AA | No sideways scrolling at 390px wide. |
| 2.1.1 Keyboard | AA | Every link and button is reachable with Tab. |
| 2.4.1 Bypass blocks | AA | "Skip to main content" link is the first focusable item. |
| 2.4.7 / 2.4.11 Focus visible | AA | 3px outline, oxblood on white and champagne on charcoal. |
| 2.5.8 Target size | AA | Buttons are at least 44px tall. |
| 4.1.2 Name, role, value | AA | Mobile menu button uses aria-expanded and aria-controls. |
| 2.3.3 Animation | AAA | Fade-ins and the arc drawing are off under prefers-reduced-motion. |

## 3. Color contrast audit
| Pair | Colors | Ratio | Result |
|---|---|---|---|
| Main text on white | #1B1B1D on #FFFFFF | 17.20:1 | AAA pass |
| Secondary text on white | #4A4A4F on #FFFFFF | 8.81:1 | AAA pass |
| Oxblood eyebrows, prices, links on white | #8B3A2E on #FFFFFF | 7.66:1 | AAA pass |
| White on oxblood button | #FFFFFF on #8B3A2E | 7.66:1 | AAA pass |
| "Recommended" tag on white | #7A5F22 on #FFFFFF | 6.02:1 | AA pass |
| White headings on charcoal | #FFFFFF on #1B1B1D | 17.20:1 | AAA pass |
| Light text on charcoal | #F5F1E8 on #1B1B1D | 15.26:1 | AAA pass |
| Secondary text on charcoal | #CFCFD3 on #1B1B1D | 11.07:1 | AAA pass |
| Gold eyebrows on charcoal | #C9A14A on #1B1B1D | 7.11:1 | AAA pass |
| Champagne accents and links on charcoal | #D9BC82 on #1B1B1D | 9.39:1 | AAA pass |
| Maroon big numbers on charcoal | #AD4D3F on #1B1B1D | 3.20:1 | AA large text pass (decorative, hidden from screen readers) |

## 4. Keyboard navigation flow
Skip link, logo, main menu (or Menu button on small screens), Member login, hero buttons ("I teach", "I run a business"), the three "ways in" links, chalkcast links, custom build links, Launch Studio buttons, contact cards, email link, footer links. Same-page links move focus to the target section.

## 5. Screen reader testing
Checked in a headless browser with the accessibility tree: landmarks, heading order and link names read correctly. Still needs a hands-on pass with VoiceOver (Safari) and NVDA (Firefox) before launch.

## 6. Known limitations and plan
- The page has not yet had a hands-on screen reader test. Do this before merging.
- The "Recommended" tag reaches AA, not AAA. It could be darkened to reach 7:1 if needed.

## 7. Reviewer
Prepared by Claude for Dr. Sharilyn Rennie. Final review: Dr. Sharilyn Rennie.


## SOMA landing page (`soma/index.html`), December 12, 2026

- WCAG 2.2 AA target. Skip link, one h1, ordered headings, header/main/footer landmarks, visible 3 px focus outline, 44 px buttons, decorative hero image with empty alt, prefers-reduced-motion respected.
- Contrast: charcoal #41443D text on warm white #FAF9F6 (9.41:1), soft ivory #F3F0E9 (8.71:1), white (9.91:1), pale sage #E4E7DF (7.93:1); warm white on charcoal buttons (9.41:1). Olive #777D6D badge borders 4.04:1 (non-text, passes 3:1).
- Evidence badges carry a text label, not color alone.
- Keyboard: all links reachable in reading order; checked in headless Chrome at 1280 px and 390 px with no script errors.
- Screen reader: not yet tested. Planned: VoiceOver and NVDA, inside the Kajabi iframe.
- Palette note: SOMA keeps its own approved sage and ivory palette (decision December 5, 2026), separate from the MedMasters primary palette.
