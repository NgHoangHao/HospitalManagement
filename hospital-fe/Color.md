# UI Color Guidelines

## 1. Overview

The UI uses the **Denim** color palette as the primary brand color.

Denim provides a professional, clean, and modern visual style. Designers should use the palette consistently across all screens and components.

### Primary Color

**Denim 500 — `#297dce`**

Use Denim 500 as the main brand color for primary actions and important interactive elements.

---

# 2. Color Palette

| Token       | Hex       | Recommended Usage                                 |
| ----------- | --------- | ------------------------------------------------- |
| `denim-50`  | `#f2f7fd` | Very light background, selected background        |
| `denim-100` | `#e4edfa` | Light background, hover background                |
| `denim-200` | `#c2daf5` | Borders, dividers, disabled backgrounds           |
| `denim-300` | `#8dbcec` | Secondary borders, decorative elements            |
| `denim-400` | `#509ae0` | Secondary actions, icons, hover states            |
| `denim-500` | `#297dce` | Primary buttons, links, main brand color          |
| `denim-600` | `#1b63b1` | Button hover, active states                       |
| `denim-700` | `#174e8d` | Button pressed state, strong interactive elements |
| `denim-800` | `#174375` | Dark headings, strong text                        |
| `denim-900` | `#183a62` | Very dark text, high emphasis                     |
| `denim-950` | `#102541` | Darkest text, dark UI elements                    |

---

# 3. Semantic Usage

## Primary

### Primary Action

Use:

```text
Denim 500 — #297dce
```

For:

* Primary buttons
* Main CTA buttons
* Active navigation items
* Important links
* Selected controls
* Main brand elements

Example:

```text
[ Create Account ]
```

**Background:** Denim 500
**Text:** White

---

## Primary Hover

Use:

```text
Denim 600 — #1b63b1
```

For:

* Button hover
* Link hover
* Interactive element hover

Example:

```text
Normal  → Denim 500
Hover   → Denim 600
```

---

## Primary Active / Pressed

Use:

```text
Denim 700 — #174e8d
```

For:

* Button pressed state
* Active navigation
* Selected interactive elements

Example:

```text
Normal  → #297dce
Hover   → #1b63b1
Pressed → #174e8d
```

---

# 4. Background Colors

### Main Background

Use a neutral white or very light background for the main application.

Recommended:

```text
White — #FFFFFF
```

### Secondary Background

Use:

```text
Denim 50 — #f2f7fd
```

For:

* Dashboard sections
* Cards with highlighted content
* Information panels
* Selected areas
* Subtle page backgrounds

### Highlight Background

Use:

```text
Denim 100 — #e4edfa
```

For:

* Hover backgrounds
* Selected cards
* Highlighted rows
* Active filters
* Secondary UI sections

---

# 5. Text Colors

### Primary Text

Use:

```text
Denim 950 — #102541
```

For:

* Page titles
* Important headings
* Main body text
* Important information

### Secondary Text

Use:

```text
Denim 800 — #174375
```

For:

* Secondary headings
* Labels
* Supporting information

### Muted Text

Use a neutral gray rather than Denim for low-emphasis content.

Recommended:

```text
#64748B
```

For:

* Placeholder text
* Helper text
* Metadata
* Timestamps
* Descriptions

---

# 6. Borders and Dividers

### Default Border

Use:

```text
Denim 200 — #c2daf5
```

For:

* Input borders
* Card borders
* Table borders
* Dividers

### Strong Border

Use:

```text
Denim 300 — #8dbcec
```

For:

* Focused sections
* Important containers
* Strong visual separation

Avoid using very dark Denim colors for normal borders because they can make the UI visually heavy.

---

# 7. Form Components

## Input

### Default

```text
Background: #FFFFFF
Border: Denim 200
Text: Denim 950
```

### Focus

```text
Border: Denim 500
```

Optionally add a subtle focus ring using Denim 100.

### Disabled

```text
Background: Denim 50
Border: Denim 200
Text: #94A3B8
```

---

# 8. Buttons

## Primary Button

```text
Background: Denim 500
Text: #FFFFFF
```

### Hover

```text
Background: Denim 600
```

### Active / Pressed

```text
Background: Denim 700
```

### Disabled

Use a muted neutral color rather than a strong Denim color.

---

## Secondary Button

Recommended:

```text
Background: Denim 50
Border: Denim 200
Text: Denim 700
```

### Hover

```text
Background: Denim 100
```

---

## Outline Button

```text
Background: #FFFFFF
Border: Denim 500
Text: Denim 600
```

---

# 9. Links

### Default

```text
Denim 600 — #1b63b1
```

### Hover

```text
Denim 700 — #174e8d
```

Links should be visually distinguishable from normal body text.

---

# 10. Navigation

## Sidebar / Navbar

For a light navigation design:

```text
Background: #FFFFFF
Text: Denim 800
```

### Active Item

```text
Background: Denim 50
Text: Denim 600
```

### Active Indicator

```text
Denim 500
```

### Hover

```text
Background: Denim 100
```

---

# 11. Cards

### Default Card

```text
Background: #FFFFFF
Border: Denim 200
```

### Highlighted Card

```text
Background: Denim 50
Border: Denim 200
```

### Important Card

Use a subtle Denim accent rather than filling the entire card with a dark color.

Example:

```text
Left border: Denim 500
Background: Denim 50
```

---

# 12. Tables

### Header

Recommended:

```text
Background: Denim 50
Text: Denim 800
```

### Normal Row

```text
Background: #FFFFFF
Text: Denim 950
```

### Hover Row

```text
Background: Denim 50
```

### Selected Row

```text
Background: Denim 100
```

### Divider

```text
Denim 200
```

---

# 13. Status Colors

Denim should be the **primary brand color**, but it should not replace semantic colors.

Use dedicated semantic colors for system states.

| Status  | Color       | Usage                         |
| ------- | ----------- | ----------------------------- |
| Success | `#16A34A`   | Completed, active, successful |
| Warning | `#D97706`   | Pending, attention required   |
| Error   | `#DC2626`   | Failed, invalid, dangerous    |
| Info    | `Denim 500` | Informational messages        |

Example:

```text
Success → Green
Warning → Amber
Error   → Red
Info    → Denim
```

Do not use Denim for error or warning states.

---

# 14. Dark Denim Colors

The darkest colors should be used sparingly.

### Denim 800

```text
#174375
```

Use for:

* Strong headings
* Navigation text
* Secondary dark elements

### Denim 900

```text
#183a62
```

Use for:

* High-emphasis text
* Dark UI sections

### Denim 950

```text
#102541
```

Use for:

* Primary text
* Very high contrast elements
* Dark backgrounds when appropriate

Avoid using Denim 950 for large areas unless a dark-theme or strong visual section is intentionally designed.

---

# 15. Color Hierarchy

When designing a screen, follow this hierarchy:

```text
Primary Brand
    ↓
Denim 500

Interactive
    ↓
Denim 600
Denim 700

Light UI
    ↓
Denim 50
Denim 100

Borders
    ↓
Denim 200
Denim 300

Secondary UI
    ↓
Denim 400

Strong Text
    ↓
Denim 800
Denim 900
Denim 950
```

---

# 16. Recommended Design Ratio

A screen should **not** be filled with Denim.

Recommended visual balance:

```text
60–70%  Neutral / White
20–30%  Light Denim
5–10%   Primary Denim
```

Use Denim primarily to guide the user's attention toward important actions and information.

### Example

A dashboard could use:

* White → main page background
* Denim 50 → dashboard cards
* Denim 100 → hover/selected areas
* Denim 500 → primary buttons and charts
* Denim 600 → active states
* Denim 950 → headings

---

# 17. Accessibility

Text and interactive elements must maintain sufficient contrast against their backgrounds.

Recommended combinations:

### Good

```text
Denim 950 on White
Denim 900 on White
Denim 800 on White
White on Denim 600
White on Denim 700
```

For small text, avoid using lighter colors such as Denim 300 or Denim 400 directly on white because they may have insufficient contrast.

---

# 18. Design Rules

### DO

* Use Denim 500 as the primary brand color.
* Use Denim 50–100 for subtle backgrounds.
* Use Denim 200–300 for borders and dividers.
* Use Denim 600–700 for interactive states.
* Use Denim 800–950 for high-emphasis text.
* Use semantic colors for success, warning, and error states.
* Keep the overall UI mostly neutral and use Denim as an accent.

### DON'T

* Do not use Denim 500 for every element.
* Do not use dark Denim colors for every border.
* Do not use Denim to represent error or warning states.
* Do not use light Denim text on white backgrounds for important information.
* Do not mix many different Denim shades within one component unnecessarily.
* Do not use highly saturated colors without a clear semantic purpose.

---

# 19. Quick Reference

```text
Primary:
Denim 500 → #297dce

Hover:
Denim 600 → #1b63b1

Active:
Denim 700 → #174e8d

Light Background:
Denim 50 → #f2f7fd

Secondary Background:
Denim 100 → #e4edfa

Border:
Denim 200 → #c2daf5

Secondary Border:
Denim 300 → #8dbcec

Secondary Action:
Denim 400 → #509ae0

Strong Text:
Denim 800 → #174375

High Emphasis:
Denim 900 → #183a62

Darkest:
Denim 950 → #102541
```

# 20. Design Principle

> **Use Denim to communicate identity and interaction, not to decorate every element.**

The UI should feel **clean, professional, consistent, accessible, and focused on user actions**.
