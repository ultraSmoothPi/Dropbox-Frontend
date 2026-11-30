# Soft Smart Living --- Design Theme Specification

**Project:** Smart DIY Drop Box\
**Theme name:** Soft Smart Living\
**Design direction:** Friendly & Minimal\
**Display modes:** Light Mode + Dark Mode\
**Dashboard scope:** All-in-one Dashboard\
**Status:** Initial design specification for development

------------------------------------------------------------------------

## 1. Theme Overview

Soft Smart Living is a friendly, minimal visual theme for the Smart DIY
Drop Box web dashboard. It combines a calm smart-home aesthetic with the
clarity required for an IoT management interface.

The interface should feel approachable and modern rather than industrial
or overly technical, while remaining clear and dependable when
displaying device states, parcel activity, and system alerts.

### Design keywords

-   Friendly
-   Minimal
-   Clean
-   Soft
-   Smart Living
-   Accessible

### Design principles

1.  **Calm by default:** Use warm neutral backgrounds and restrained
    brand colors.
2.  **Clear information hierarchy:** Make key metrics, device states,
    and important actions easy to scan.
3.  **Consistent components:** Reuse the same cards, buttons, spacing,
    and status patterns throughout the dashboard.
4.  **Meaningful color:** Reserve semantic colors for system states and
    alerts.
5.  **Theme consistency:** Light and Dark Mode should share the same
    brand identity and component structure.

------------------------------------------------------------------------

## 2. Brand Color Palette

The primary brand palette is based on **Sage Green + Warm Neutral**.

  -----------------------------------------------------------------------
  Token                   Hex                     Intended use
  ----------------------- ----------------------- -----------------------
  Primary Sage            `#668B75`               Brand color, primary
                                                  buttons, active
                                                  navigation, key actions

  Soft Sage               `#A8C3AE`               Secondary elements,
                                                  decorative accents,
                                                  dark-mode highlights

  Pale Green              `#E8F0E9`               Soft highlights,
                                                  selected states, subtle
                                                  brand backgrounds

  Warm Background         `#F6F5F0`               Main Light Mode
                                                  background

  White                   `#FFFFFF`               Light Mode cards and
                                                  surfaces

  Deep Forest             `#34443A`               Headings, primary text,
                                                  dark brand elements
  -----------------------------------------------------------------------

### Palette usage guidance

-   Use Primary Sage for important actions and selected navigation
    states.
-   Use Soft Sage and Pale Green for secondary emphasis, not for every
    component.
-   Use Warm Background to create a softer appearance than pure white
    across the whole page.
-   Use Deep Forest for strong text contrast in Light Mode.
-   Avoid using the full palette at equal intensity. Most of the
    interface should remain neutral.

------------------------------------------------------------------------

## 3. Light Mode Tokens

Light Mode is the recommended default mode.

  CSS variable              Hex         Usage
  ------------------------- ----------- ---------------------------------------
  `--color-background`      `#F6F5F0`   Main page background
  `--color-surface`         `#FFFFFF`   Cards, panels, dropdowns
  `--color-primary`         `#668B75`   Primary actions and active states
  `--color-primary-light`   `#A8C3AE`   Secondary brand elements
  `--color-primary-soft`    `#E8F0E9`   Subtle highlights
  `--color-text`            `#34443A`   Main text and headings
  `--color-text-muted`      `#78847B`   Supporting text and metadata
  `--color-border`          `#E5E8E2`   Card borders, dividers, input borders

### Light Mode guidance

-   Use `#F6F5F0` as the page background.
-   Use white surfaces for cards and content panels.
-   Use `#34443A` for primary text.
-   Use `#78847B` for secondary labels, timestamps, and descriptions.
-   Use subtle borders rather than heavy shadows to separate sections.

------------------------------------------------------------------------

## 4. Dark Mode Tokens

Dark Mode should preserve the Sage Green identity while using deep
green-gray surfaces instead of pure black.

  -------------------------------------------------------------------------
  CSS variable              Hex                     Usage
  ------------------------- ----------------------- -----------------------
  `--color-background`      `#18221C`               Main page background

  `--color-surface`         `#26352C`               Cards, panels,
                                                    dropdowns

  `--color-primary`         `#668B75`               Primary actions and
                                                    active states

  `--color-primary-light`   `#A8C3AE`               Highlights and
                                                    secondary brand
                                                    elements

  `--color-text`            `#F0F4EF`               Main text and headings

  `--color-text-muted`      `#B5C2B8`               Supporting text and
                                                    metadata

  `--color-border`          `#39483E`               Card borders, dividers,
                                                    input borders
  -------------------------------------------------------------------------

### Dark Mode guidance

-   Use `#18221C` for the page background.
-   Use `#26352C` for cards and content surfaces.
-   Use `#F0F4EF` for primary text.
-   Use `#B5C2B8` for secondary text.
-   Use `#A8C3AE` for subtle brand emphasis.
-   Avoid pure black backgrounds and large areas of highly saturated
    color.

------------------------------------------------------------------------

## 5. Semantic Colors

Semantic colors communicate system state. They should remain distinct
from the brand palette so that users can recognize alerts quickly.

  -----------------------------------------------------------------------
  Status            Light Mode color  Suggested Dark    Example meaning
                                      Mode color        
  ----------------- ----------------- ----------------- -----------------
  Success           `#16A34A`         `#4ADE80`         Online,
                                                        available,
                                                        completed

  Warning           `#D97706`         `#FBBF24`         Low battery,
                                                        attention
                                                        required

  Error             `#DC2626`         `#F87171`         Device error,
                                                        failed operation

  Information       `#2563EB`         `#60A5FA`         Parcel received,
                                                        new update

  Neutral           `#64748B`         `#94A3B8`         Offline,
                                                        inactive, unknown
  -----------------------------------------------------------------------

### Status UI guidance

-   Pair status colors with text labels or icons; do not rely on color
    alone.
-   Use status badges for compact states such as `Online`, `Offline`,
    `Warning`, and `Error`.
-   Use red only for errors or destructive actions.
-   Use yellow/orange for conditions that require attention but are not
    necessarily failures.
-   Make sure status text remains readable against its badge background.

------------------------------------------------------------------------

## 6. Typography

**Recommended typeface:** Inter

Suggested hierarchy:

  Element           Suggested style
  ----------------- ------------------------------
  Page title        24--28px, semibold
  Section heading   18--20px, semibold
  Card title        14--16px, medium or semibold
  Body text         14--16px, regular
  Supporting text   12--14px, regular
  Metric value      28--32px, semibold

Typography guidance:

-   Use a consistent type scale across pages.
-   Keep body text comfortably readable.
-   Use tabular numerals for counters, metrics, and timestamps where
    supported.
-   Avoid using too many font weights.

------------------------------------------------------------------------

## 7. Shape, Spacing, and Elevation

  Property               Recommendation
  ---------------------- ------------------------------------------
  Card radius            `16px`
  Button radius          `10px`
  Input radius           `10px`
  Small badge radius     Pill or `999px`
  Card border            `1px solid` using the theme border token
  Card shadow            Subtle, optional
  Base spacing unit      `4px`
  Common component gap   `8px`, `12px`, `16px`, `24px`

### Layout guidance

-   Prefer whitespace over unnecessary separators.
-   Use consistent internal padding in cards.
-   Group related information together.
-   Avoid excessive gradients, strong shadows, and decorative effects.
-   Keep interactive targets large enough to use comfortably.

------------------------------------------------------------------------

## 8. Dashboard Information Architecture

The All-in-one Dashboard should organize the main functions into five
areas.

### 8.1 Overview

Purpose: Give users a quick summary of parcel activity and system
health.

Suggested components:

-   Total parcels
-   Available boxes
-   Occupied boxes
-   Recent parcel activity
-   Overall device connection state
-   Important alerts

### 8.2 Box Management

Purpose: Show the state and availability of each drop box compartment.

Suggested components:

-   Box/compartment list or grid
-   Available / occupied state
-   Lock state
-   Door state
-   Last updated time
-   Manual action controls, if supported by the hardware and access
    permissions

### 8.3 Parcel Management

Purpose: Manage incoming and outgoing parcels.

Suggested components:

-   Incoming parcels
-   Outgoing parcels
-   Parcel status
-   Parcel history
-   Received and collected timestamps
-   Search and filtering

### 8.4 Device Monitoring

Purpose: Monitor the IoT device and its connected components.

Suggested components:

-   Main controller status
-   Door sensor status
-   Lock status
-   Wi-Fi connection
-   Battery or power status, if available
-   Last communication time
-   Device warnings and errors

### 8.5 Settings

Purpose: Configure the system and user experience.

Suggested components:

-   User management
-   Device settings
-   Notification preferences
-   Theme selection
-   Account settings

> Implementation note: Only display hardware metrics and controls that
> are actually supported by the project. For example, do not show
> battery status if the device has no battery sensor or battery-powered
> subsystem.

------------------------------------------------------------------------

## 9. Component Styling

### Sidebar

-   Use a quiet neutral or Deep Forest background.
-   Highlight the active navigation item with a soft Sage treatment.
-   Use simple, consistent line icons.
-   Keep labels short and clear.

### Navbar

-   Include the page title or breadcrumb.
-   Provide notification access where applicable.
-   Include a Light/Dark theme toggle.
-   Keep account controls grouped together.

### Summary cards

-   Use the theme surface color.
-   Show one primary metric per card.
-   Pair each metric with a concise label and a meaningful icon.
-   Use Sage Green for neutral emphasis; use semantic colors only when
    the metric represents a status.

### Buttons

-   Primary: Sage Green background with white text.
-   Secondary: Surface background with a visible border.
-   Destructive: Error color, reserved for destructive actions.
-   Disabled: Muted surface and text colors with a clear disabled state.

### Tables and lists

-   Use clear column headings.
-   Keep row spacing comfortable.
-   Use subtle dividers.
-   Provide empty, loading, and error states.
-   Use status badges for state fields.

### Charts

Suggested palette:

-   Primary series: `#668B75`
-   Secondary series: `#A8C3AE`
-   Highlight: `#D97706`
-   Neutral series: `#94A3A0`

Keep chart labels, legends, and tooltips readable in both modes. Chart
colors should not be the only way to distinguish series.

------------------------------------------------------------------------

## 10. CSS Variables Starter

The following is a starting point for a CSS-based theme implementation.
Components should consume semantic variables rather than hardcoding
colors.

``` css
:root {
  color-scheme: light;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #E8F0E9;

  /* Surfaces and text */
  --color-background: #F6F5F0;
  --color-surface: #FFFFFF;
  --color-text: #34443A;
  --color-text-muted: #78847B;
  --color-border: #E5E8E2;

  /* Semantic */
  --color-success: #16A34A;
  --color-warning: #D97706;
  --color-error: #DC2626;
  --color-info: #2563EB;
  --color-neutral: #64748B;

  /* Shape */
  --radius-card: 16px;
  --radius-button: 10px;
  --radius-input: 10px;
}

[data-theme="dark"] {
  color-scheme: dark;

  /* Brand */
  --color-primary: #668B75;
  --color-primary-light: #A8C3AE;
  --color-primary-soft: #34483A;

  /* Surfaces and text */
  --color-background: #18221C;
  --color-surface: #26352C;
  --color-text: #F0F4EF;
  --color-text-muted: #B5C2B8;
  --color-border: #39483E;

  /* Semantic */
  --color-success: #4ADE80;
  --color-warning: #FBBF24;
  --color-error: #F87171;
  --color-info: #60A5FA;
  --color-neutral: #94A3B8;
}
```

Example usage:

``` css
body {
  background: var(--color-background);
  color: var(--color-text);
}

.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
}

.button-primary {
  background: var(--color-primary);
  color: #FFFFFF;
  border-radius: var(--radius-button);
}
```

------------------------------------------------------------------------

## 11. Theme Switching

Recommended behavior:

1.  Use Light Mode as the initial default.
2.  Provide a visible theme toggle in the navbar or user settings.
3.  Apply the selected theme consistently to every page and component.
4.  Persist the user's selection using the application's chosen
    preference-storage mechanism.
5.  Consider supporting a `System` option in addition to Light and Dark.
6.  Avoid flashing the wrong theme during initial page load.

Suggested theme values:

-   `light`
-   `dark`
-   `system` (optional)

The theme should be applied at the application root, for example with
`data-theme="light"` or `data-theme="dark"`.

------------------------------------------------------------------------

## 12. Accessibility and Usability Checklist

-   [ ] Text and interactive elements have sufficient contrast.
-   [ ] Status is communicated through text or icons as well as color.
-   [ ] Buttons and controls have visible hover, focus, active, and
    disabled states.
-   [ ] Keyboard navigation is supported.
-   [ ] Form fields have clear labels and validation messages.
-   [ ] Loading, empty, offline, and error states are designed.
-   [ ] Dark Mode text and status badges remain readable.
-   [ ] Layout remains usable on desktop, tablet, and mobile screens.
-   [ ] Important device actions provide confirmation or feedback.
-   [ ] Destructive actions require appropriate confirmation.

------------------------------------------------------------------------

## 13. Development Notes

Recommended implementation approach:

1.  Define theme tokens as CSS variables.
2.  Build reusable components such as `Card`, `StatusBadge`,
    `MetricCard`, `Button`, and `PageHeader`.
3.  Make components use semantic tokens instead of literal color values.
4.  Implement Light/Dark switching at the application root.
5.  Test both modes on every dashboard page.
6.  Validate status colors and accessibility before polishing decorative
    details.

Suggested component structure:

``` text
src/
  components/
    layout/
      AppLayout
      Sidebar
      Navbar
    ui/
      Button
      Card
      StatusBadge
      MetricCard
      ThemeToggle
  pages/
    Overview
    BoxManagement
    ParcelManagement
    DeviceMonitoring
    Settings
  styles/
    tokens.css
    themes.css
    globals.css
```

This is a suggested structure, not a required framework or folder
convention.

------------------------------------------------------------------------

## 14. Final Design Summary

  Property             Decision
  -------------------- -------------------------
  Project              Smart DIY Drop Box
  Theme                Soft Smart Living
  Style                Friendly & Minimal
  Brand color          Sage Green
  Supporting palette   Warm Neutral
  Display modes        Light + Dark
  Default mode         Light
  Dashboard type       All-in-one
  Typography           Inter
  UI pattern           Card-based layout
  Card radius          16px
  Button radius        10px
  Icon style           Lucide-style line icons

### Design intent

The Soft Smart Living theme should make the Smart DIY Drop Box dashboard
feel like a polished smart-home product: approachable for everyday
users, easy to understand, and capable of presenting device and parcel
information clearly.

Use this document as the initial design-system reference. Refine exact
colors, contrast, component behavior, and responsive layouts during
implementation and usability testing.
