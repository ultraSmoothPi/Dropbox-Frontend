
# NovaSpark Design System — Soft Smart Living (Sage + Mustard Edition)

> Updated color theme for NovaSpark using Sage Green, Warm Neutral, and Muted Mustard. This edition improves visual contrast and information hierarchy while preserving the original design principles, component structure, layout, typography, and interaction patterns.

---

## Brand Identity

**Brand Name:** NovaSpark  
**Tagline:** *Ignite Your Ideas*  
**Industry:** SaaS / Productivity  
**Visual Theme:** Soft Smart Living — Friendly, Minimal, Clean, Soft, Accessible  
**Color Direction:** Sage Green + Warm Neutral + Muted Mustard  
**Display Modes:** Light (default) + Dark

### Design Principles

1. **Calm by default** — Use warm backgrounds and Sage Green as the primary brand color.
2. **Clear information hierarchy** — Important metrics, statuses, and primary actions should be easy to identify. Use Mustard to emphasize selected information.
3. **Consistent components** — Maintain consistent card, button, spacing, and status patterns throughout the system.
4. **Meaningful color** — Semantic colors are reserved for statuses and alerts. Mustard is a brand accent, not a replacement for warning colors.
5. **Theme consistency** — Light and Dark modes share the same identity and component structure.

---

## Summary of Changes

| Area | Previous / Base | New Value | Usage |
|---|---|---|---|
| Primary | `#668B75` | `#668B75` | Brand actions, navigation |
| Primary Strong | `#4F7260` | `#4F7260` | High-contrast buttons and links |
| Deep Forest | `#34443A` | `#34443A` | Headings and primary text |
| Warm Background | `#F6F5F0` | `#F6F5F0` | Main background |
| Soft Sage | `#A8C3AE` | `#A8C3AE` | Secondary brand elements |
| Pale Green | `#E8F0E9` | `#E8F0E9` | Selected states |
| Mustard Accent | — | `#D4A64A` | Highlights and key metrics |
| Mustard Strong | — | `#8A641F` | Mustard text and icons |
| Mustard Soft | — | `#F5EBD2` | Highlight backgrounds |
| Card Radius | 12px | 16px | Cards |
| Button/Input Radius | 8px / 4px | 10px | Controls |
| Shadows | Dark shadows | Soft green-tinted shadows | Subtle elevation |

---

## Color Palette

### 1. Primary Brand Colors

| Name | Hex | Usage |
|---|---|---|
| Nova Sage | `#668B75` | Primary actions, links, active navigation |
| Nova Sage Strong | `#4F7260` | Primary button backgrounds, small brand text and links |
| Soft Sage | `#A8C3AE` | Secondary elements, decorative accents |
| Pale Green | `#E8F0E9` | Selected states, subtle backgrounds |
| Deep Forest | `#34443A` | Headings, primary text, dark header/sidebar |
| Warm Background | `#F6F5F0` | Main page background |
| White | `#FFFFFF` | Cards and surfaces in Light Mode |

### 2. Sage + Mustard Accent Colors

| Name | Hex | Usage |
|---|---|---|
| Nova Mustard | `#D4A64A` | Key metrics, featured actions, chart highlights |
| Mustard Strong | `#8A641F` | Mustard-colored text and icons on light backgrounds |
| Mustard Soft | `#F5EBD2` | Highlight panels, selected metric cards |
| Mustard Deep | `#AE8334` | Hover states and decorative emphasis |

#### Mustard Usage Guidelines

- Use Mustard as a secondary accent, not as the primary brand color.
- Apply Mustard to important metrics, featured content, selected elements, and visual highlights.
- Use Mustard Soft for larger highlighted areas.
- Use Mustard Strong for small text and icons on light backgrounds.
- Avoid using white small text directly on `#D4A64A`.
- Do not apply Mustard to every card or button.
- Maintain Sage Green as the dominant brand identity.

### 3. Semantic Colors

| Name | Light | Dark | Usage |
|---|---|---|---|
| Success | `#16A34A` | `#4ADE80` | Online, available, completed |
| Warning | `#B7791F` | `#FBBF24` | Attention required, approaching limits |
| Error | `#DC2626` | `#F87171` | Errors, failed operations |
| Info Blue | `#2563EB` | `#60A5FA` | Updates and informational messages |
| Neutral Slate | `#64748B` | `#94A3B8` | Offline, inactive, unknown |

**Important:** Mustard is a brand accent, not a replacement for semantic Warning. Use Warning colors only when the information genuinely represents a warning or cautionary state.

### 4. Neutral Colors

| Name | Hex | Usage |
|---|---|---|
| Gray 900 / Deep Forest | `#34443A` | Primary text |
| Gray 700 | `#5F6D63` | Important secondary text |
| Gray 600 | `#78847B` | Metadata and secondary information |
| Gray 400 | `#A3ADA5` | Placeholder |
| Gray 300 | `#E5E8E2` | Borders and dividers |
| Gray 100 | `#EEF0EA` | Subtle backgrounds |

### 5. Palette Usage Guidance

- Sage remains the primary brand identity.
- Mustard provides additional contrast and visual emphasis.
- Use neutral colors for most backgrounds and surfaces.
- Use Mustard selectively for important information.
- Use semantic colors only for their intended meanings.
- Pair status colors with text or icons.
- Avoid using color as the only way to communicate information.

---

## Typography

### Font Families

- **Headings:** `Inter` (Bold 700, Semibold 600)
- **Body:** `Inter` (Regular 400, Medium 500)
- **Code/Mono:** `JetBrains Mono`

### Type Scale

| Name | Size | Line Height | Weight | Usage |
|---|---|---|---|---|
| Display | 48px | 1.1 | 700 | Hero headings |
| H1 | 36px | 1.2 | 700 | Page titles |
| H2 | 28px | 1.3 | 600 | Section headings |
| H3 | 22px | 1.4 | 600 | Card headings |
| H4 | 18px | 1.4 | 600 | Sub-sections |
| Body LG | 18px | 1.6 | 400 | Lead text |
| Body | 16px | 1.6 | 400 | Default body |
| Body SM | 14px | 1.5 | 400 | Captions and labels |
| Caption | 12px | 1.4 | 500 | Metadata and tags |
| Metric | 28–32px | 1.2 | 600 | Summary and metric values |

### Typography Guidance

- Use one type scale throughout the system.
- Limit the number of font weights.
- Use tabular numerals for metrics, counters, and timestamps.
- Use `#78847B` only for lower-priority metadata.
- Use `#5F6D63` or darker for important small text.
- Mustard-colored text on light surfaces must use `#8A641F`, not `#D4A64A`.

---

## Spacing System

Based on a **4px base unit**.

| Token | Value | Usage |
|---|---|---|
| `space-1` | 4px | Tight gaps |
| `space-2` | 8px | Icon padding, component gap |
| `space-3` | 12px | Small padding |
| `space-4` | 16px | Default padding |
| `space-6` | 24px | Card padding |
| `space-8` | 32px | Section gaps |
| `space-12` | 48px | Large sections |
| `space-16` | 64px | Page sections |
| `space-24` | 96px | Hero spacing |

Prefer whitespace over unnecessary dividers. Group related information together.

---

## Border Radius

| Token | Value | Usage |
|---|---|---|
| `radius-sm` | 4px | Small tags, checkbox |
| `radius-control` | 10px | Buttons and inputs |
| `radius-md` | 8px | Small elements, tooltips |
| `radius-lg` | 12px | Modals and panels |
| `radius-xl` | 16px | Cards and feature cards |
| `radius-full` | 9999px | Pills, badges, avatars |

---

## Shadows

Use soft, subtle green-tinted shadows together with borders.

| Token | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(52,68,58,0.05)` | Subtle lift |
| `shadow-md` | `0 4px 6px rgba(52,68,58,0.06)` | Cards |
| `shadow-lg` | `0 10px 15px rgba(52,68,58,0.08)` | Dropdowns and card hover |
| `shadow-xl` | `0 20px 25px rgba(52,68,58,0.12)` | Modals |

In Dark Mode, use `rgba(0,0,0,0.3–0.4)` shadows and rely primarily on the `#39483E` border.

---

## Components

### Buttons

#### Variants

- **Primary** — Filled with Nova Sage Strong `#4F7260` and white text.
- **Secondary** — Surface background with visible border.
- **Ghost** — Transparent background with no border; hover uses Pale Green.
- **Accent** — Filled Mustard `#D4A64A` with Deep Forest `#34443A` text. Reserved for selected featured actions.
- **Destructive** — Filled Spark Red `#DC2626`, reserved for destructive actions.
- **Link** — No background, Nova Sage Strong text, underline on hover.

#### Sizes

| Size | Height | Padding | Font Size |
|---|---|---|---|
| SM | 32px | 8px 12px | 14px |
| MD | 40px | 10px 16px | 15px |
| LG | 48px | 12px 24px | 16px |

Border radius: `radius-control` (10px).

#### States

- Default → Hover → Active → Disabled.
- Primary hover: `#4F7260`.
- Mustard hover: `#AE8334`.
- Focus: visible 2px outline with offset.
- Disabled states should use muted surfaces and text.
- Do not rely on opacity alone to communicate disabled state.

### Inputs

- Height: 40px (MD), 48px (LG).
- Border: `1px solid #E5E8E2`.
- Focus border: `2px solid #668B75`.
- Border radius: `radius-control` (10px).
- Padding: `12px 16px`.
- Placeholder: Gray 400 (`#A3ADA5`).
- Error state: Red border (`#DC2626`) with a clear message below.
- Form fields must have visible labels and validation messages.
- Mustard may be used for non-error attention states, but not as a replacement for error styling.

### Cards

- Background: `#FFFFFF` (Dark: `#26352C`).
- Border: `1px solid #E5E8E2` (Dark: `#39483E`).
- Border radius: `radius-xl` (16px).
- Padding: `space-6`.
- Shadow: `shadow-sm` or `shadow-md`.
- Hover: `shadow-lg` + slight `translateY(-2px)`.

#### Summary / Metric Cards

- Show one primary value per card.
- Pair the value with a short label and meaningful icon.
- Use Sage for general brand emphasis.
- Use Mustard for one featured metric, target, or key highlight.
- For highlighted cards, prefer Mustard Soft `#F5EBD2` as the background.
- Use Mustard Strong `#8A641F` for labels and icons on Mustard Soft.

### Badges / Tags

Shape: pill (`radius-full`).

| Variant | Background (Light) | Text (Light) | Background (Dark) | Text (Dark) |
|---|---|---|---|---|
| Default | `#EEF0EA` | `#34443A` | `#39483E` | `#F0F4EF` |
| Primary | `#E8F0E9` | `#4F7260` | `#34483A` | `#A8C3AE` |
| Accent | `#F5EBD2` | `#8A641F` | `rgba(212,166,74,0.16)` | `#E8C879` |
| Success | `#DCFCE7` | `#15803D` | `rgba(74,222,128,0.15)` | `#4ADE80` |
| Warning | `#FEF3C7` | `#92400E` | `rgba(251,191,36,0.15)` | `#FBBF24` |
| Danger | `#FEE2E2` | `#B91C1C` | `rgba(248,113,113,0.15)` | `#F87171` |
| Info | `#DBEAFE` | `#1D4ED8` | `rgba(96,165,250,0.15)` | `#60A5FA` |
| Neutral | `#E2E8F0` | `#475569` | `rgba(148,163,184,0.15)` | `#94A3B8` |

Include text or an icon in every badge (e.g. Online, Offline, Warning, Error).

Accent badges are for featured emphasis, not operational warnings.

### Navigation

- Sidebar width: 240px expanded, 64px collapsed.
- Top navbar height: 64px.
- Item padding: `12px 16px`.
- Icon size: 20px.
- Sidebar background: neutral (`#FFFFFF` / Warm Background) or Deep Forest `#34443A`.
- Active item: Nova Sage left border (3px) + Pale Green `#E8F0E9` background.
- Deep Forest sidebar active item: `#34483A` background + `#A8C3AE` text.
- Mustard may indicate one featured destination or notification indicator.
- Do not use Mustard for every active navigation item.
- Use consistent line icons and short, clear labels.
- Navbar includes page title or breadcrumb, notifications, theme toggle, and account controls.

### Tables and Lists

- Clear column headings.
- Comfortable row spacing.
- Subtle dividers (`#E5E8E2`).
- Include empty, loading, and error states.
- Use status badges for status columns.
- Use restrained Mustard highlights for selected rows or important values only.

### Charts

| Series | Color |
|---|---|
| Primary | `#668B75` |
| Secondary | `#A8C3AE` |
| Highlight | `#D4A64A` |
| Neutral | `#94A3A0` |
| Information | `#6D8FA3` |

Use Mustard for key data points, target lines, or selected series.

Labels, legends, and tooltips must be readable in both themes. Do not distinguish series by color alone; use markers, patterns, or labels.

---

## Iconography

- **Library:** Lucide Icons (line icons).
- **Default size:** 20px inline, 24px standalone.
- **Stroke width:** 1.5px.
- **Color:** Inherits from text color.
- Pair every icon with an `aria-label` or visible text.
- Mustard icons are reserved for important highlights.
- Use Mustard Strong on light surfaces for small icons.

---

## Motion & Animation

| Token | Duration | Easing | Usage |
|---|---|---|---|
| `anim-fast` | 100ms | ease-out | Hover states |
| `anim-base` | 200ms | ease-in-out | Transitions |
| `anim-slow` | 350ms | ease-in-out | Modals and drawers |
| `anim-spring` | 400ms | cubic-bezier(0.34,1.56,0.64,1) | Scale-in effects |

Avoid flashy gradients, strong shadows, and unnecessary decorative effects.

---

## Grid & Layout

- **Max content width:** 1280px.
- **Gutter:** 24px.
- **Columns:** 12.

| Breakpoint | Width |
|---|---|
| `sm` | 640px |
| `md` | 768px |
| `lg` | 1024px |
| `xl` | 1280px |
| `2xl` | 1536px |

The layout must work on desktop, tablet, and mobile.

---

## Dark Mode

Dark Mode preserves the Sage identity and uses deep green-gray surfaces instead of pure black.

Mustard becomes a restrained highlight rather than a large-area background.

| Token | Light Value | Dark Equivalent |
|---|---|---|
| Page background | `#F6F5F0` | `#18221C` |
| Surface | `#FFFFFF` | `#26352C` |
| Subtle background | `#EEF0EA` | `#34483A` |
| Primary text | `#34443A` | `#F0F4EF` |
| Muted text | `#78847B` | `#B5C2B8` |
| Border | `#E5E8E2` | `#39483E` |
| Primary | `#668B75` | `#668B75` |
| Primary Strong | `#4F7260` | `#A8C3AE` |
| Primary Light | `#A8C3AE` | `#A8C3AE` |
| Primary Soft | `#E8F0E9` | `#34483A` |
| Mustard Accent | `#D4A64A` | `#E8C879` |
| Mustard Soft | `#F5EBD2` | `rgba(212,166,74,0.16)` |
| Mustard Text | `#8A641F` | `#E8C879` |

Avoid pure-black backgrounds and large areas of highly saturated colors.

### Theme Switching

1. Light Mode is the default.
2. Provide a visible theme toggle in the navbar or settings.
3. Apply the selected theme consistently to every page and component.
4. Persist the user's preference using the application's preference mechanism.
5. Consider a `system` option.
6. Prevent a flash of the wrong theme during page load.

Theme values: `light`, `dark`, `system` (optional).

Set the root using `data-theme="light"` or `data-theme="dark"`.

---

## CSS Variables Starter

```css
:root {
  color-scheme: light;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-strong: #4F7260;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #E8F0E9;

  /* Sage + Mustard Accent */
  --color-accent: #D4A64A;
  --color-accent-strong: #8A641F;
  --color-accent-soft: #F5EBD2;
  --color-accent-hover: #AE8334;

  /* Surfaces and Text */
  --color-background: #F6F5F0;
  --color-surface: #FFFFFF;
  --color-surface-subtle: #EEF0EA;
  --color-text: #34443A;
  --color-text-muted: #78847B;
  --color-text-secondary: #5F6D63;
  --color-placeholder: #A3ADA5;
  --color-border: #E5E8E2;

  /* Semantic */
  --color-success: #16A34A;
  --color-warning: #B7791F;
  --color-error: #DC2626;
  --color-info: #2563EB;
  --color-neutral: #64748B;

  /* Shape */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-xl: 16px;
  --radius-card: 16px;
  --radius-button: 10px;
  --radius-input: 10px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(52,68,58,0.05);
  --shadow-md: 0 4px 6px rgba(52,68,58,0.06);
  --shadow-lg: 0 10px 15px rgba(52,68,58,0.08);
  --shadow-xl: 0 20px 25px rgba(52,68,58,0.12);

  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, monospace;
}

[data-theme="dark"] {
  color-scheme: dark;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-strong: #A8C3AE;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #34483A;

  /* Sage + Mustard Accent */
  --color-accent: #E8C879;
  --color-accent-strong: #E8C879;
  --color-accent-soft: rgba(212,166,74,0.16);
  --color-accent-hover: #D4A64A;

  /* Surfaces and Text */
  --color-background: #18221C;
  --color-surface: #26352C;
  --color-surface-subtle: #34483A;
  --color-text: #F0F4EF;
  --color-text-muted: #B5C2B8;
  --color-text-secondary: #C5D0C7;
  --color-placeholder: #7F8E84;
  --color-border: #39483E;

  /* Semantic */
  --color-success: #4ADE80;
  --color-warning: #FBBF24;
  --color-error: #F87171;
  --color-info: #60A5FA;
  --color-neutral: #94A3B8;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.30);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.30);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.35);
  --shadow-xl: 0 20px 25px rgba(0,0,0,0.40);
}
```

### CSS Usage Example

```css
body {
  background: var(--color-background);
  color: var(--color-text);
  font-family: var(--font-sans);
}

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow 200ms ease-in-out, transform 200ms ease-in-out;
}

.card:hover {
  box-shadow: var(--shadow-lg);
  transform: translateY(-2px);
}

.button-primary {
  background: var(--color-primary-strong);
  color: #FFFFFF;
  border-radius: var(--radius-button);
}

.button-primary:hover {
  background: #3F5F4E;
}

.button-accent {
  background: var(--color-accent);
  color: #34443A;
  border-radius: var(--radius-button);
}

.button-accent:hover {
  background: var(--color-accent-hover);
}

.button-primary:focus-visible,
.button-accent:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}
```

---

## Accessibility

- Minimum contrast ratio: **4.5:1** for normal text and **3:1** for large text and essential UI boundaries.
- All interactive elements must have visible hover, focus, active, and disabled states.
- Touch targets minimum: 44 × 44px where practical.
- Pair icons with `aria-label` or visible text.
- Support keyboard navigation: Tab, Enter, Escape, and Arrow keys where appropriate.
- Communicate status with text or icons as well as color.
- Provide loading, empty, offline, and error states.
- Ensure Dark Mode text and status badges remain readable.
- Confirm destructive actions before execution.
- Do not use `#D4A64A` for small text on white or pale backgrounds; use `#8A641F`.
- Verify final color combinations with a contrast checker during implementation.

### Contrast Guidance

| Color Pairing | Approx. Contrast / Guidance |
|---|---|
| White on Nova Sage `#668B75` | About 3.8:1; suitable for large text and UI emphasis, not normal-size text |
| White on Nova Sage Strong `#4F7260` | About 5.4:1; preferred for primary button text |
| Deep Forest `#34443A` on Mustard `#D4A64A` | Strong pairing for accent buttons and highlighted surfaces |
| Mustard Strong `#8A641F` on Mustard Soft `#F5EBD2` | Preferred for small accent labels and icons |
| Gray 600 `#78847B` on white | About 3.9:1; use only for lower-priority metadata |
| Gray 700 `#5F6D63` on white | Preferred for important secondary text |

Contrast ratios are approximate. Recheck final rendered colors and font sizes before release.

---

## Dashboard Patterns (Optional)

For an all-in-one dashboard, use these patterns where supported by the product.

| Area | Suggested Components |
|---|---|
| Overview | Summary/metric cards, recent activity, overall system state, important alerts |
| Management Pages | List or grid, status, last updated time, search/filter, action controls |
| Monitoring | Device/service status, connection state, last communication time, warnings/errors |
| Settings | User management, notification preferences, theme selection, account settings |

Show only metrics and controls that the system actually supports.

### Suggested Component Structure

```text
src/
  components/
    layout/   AppLayout, Sidebar, Navbar
    ui/       Button, Card, StatusBadge, MetricCard, ThemeToggle
  styles/     tokens.css, themes.css, globals.css
```

---

## Implementation Notes

- Keep the existing NovaSpark component inventory and page structure unchanged.
- Apply the new accent tokens through design tokens rather than hard-coding colors in individual components.
- Sage remains the primary brand color.
- Mustard is a restrained secondary accent for visual hierarchy.
- Keep semantic states independent from decorative accent colors.
- Validate contrast in both Light and Dark Modes before release.
