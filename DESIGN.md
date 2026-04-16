# Design Brief

## Direction

Budget Tracker — A professional financial clarity tool where users see spending distribution at a glance through category-coded visualization and semantic color hierarchy.

## Tone

Refined minimalism with calm trust — professional financial confidence without anxiety or chaos. Every decision serves clarity and control.

## Differentiation

Semantic color coding across every surface (donut chart, category tags, spending lists) creates instant visual comprehension of where money goes. Chart colors encode category meaning: warm tones (food, housing), cool tones (utilities, savings).

## Color Palette

| Token         | OKLCH            | Role                                          |
| ------------- | ---------------- | --------------------------------------------- |
| background    | 0.98 0.008 250   | Off-white, cool calm (light); dark blue (dark) |
| foreground    | 0.16 0.015 250   | Deep slate text for readability                |
| card          | 1.0 0.004 250    | Pure white card surfaces                       |
| primary       | 0.38 0.18 260    | Deep slate blue (trust, financial stability)   |
| accent        | 0.56 0.16 150    | Emerald green (positive, savings, income)      |
| muted         | 0.94 0.01 250    | Light grey for secondary UI                    |
| destructive   | 0.55 0.22 25     | Warm red-orange (overspending alert)           |
| chart-1       | 0.65 0.22 40     | Warm coral (food & dining)                     |
| chart-2       | 0.55 0.18 240    | Cool slate (utilities & bills)                 |
| chart-3       | 0.6 0.15 190     | Teal (transportation)                          |
| chart-4       | 0.56 0.16 150    | Emerald (savings & income)                     |
| chart-5       | 0.7 0.16 110     | Warm gold (entertainment)                      |

## Typography

- Display: General Sans — dashboard headers, month/year labels, category section titles. Weight: bold. Tracking: tight.
- Body: General Sans — expense amounts, descriptions, labels, navigation. Weight: regular/medium. Letter-spacing: normal.
- Mono: JetBrains Mono — transaction amounts, currency values. Weight: regular. Creates visual weight and precision.
- Scale: hero `text-3xl md:text-4xl bold tracking-tight`, h2 `text-2xl bold`, label `text-xs semibold tracking-widest uppercase`, body `text-base`

## Elevation & Depth

Cards sit elevated on light background with 1px borders and subtle shadows (shadow-xs). Category breakdown sections use alternating `bg-muted/5` for rhythm. Chart donut sits in primary card with `shadow-elevated` for prominence.

## Structural Zones

| Zone           | Background          | Border           | Notes                                              |
| -------------- | ------------------- | ---------------- | -------------------------------------------------- |
| Header         | bg-card border-b    | 1px border-border | Month/year + summary stats in horizontal layout    |
| Dashboard      | bg-background       | —                | Donut chart card + category breakdown grid         |
| Expense List   | bg-background       | —                | Table/list with alternating row background (muted) |
| Add Expense    | bg-card             | 1px border-border | Modal or slide-in form with date/category selectors |
| Sidebar        | sidebar colors      | 1px sidebar-border| Category filters, month picker, settings nav       |

## Spacing & Rhythm

Grid-based layout with 16px (`space-4`) sections, 8px (`space-2`) micro-spacing within components. Header: 24px top/bottom padding. Dashboard cards: 16px padding. Expense list rows: 12px vertical, 16px horizontal. Category breakdown: 2-column grid `gap-4` on mobile, 3-column on `md:`, 4-column on `lg:`.

## Component Patterns

- Buttons: Primary (slate blue bg, white text), Secondary (muted bg, slate text). Round corners `rounded-lg`, hover darkens primary 8% (lightness -0.05), transitions on `transition-smooth`.
- Cards: White background, 1px slate border, `rounded-lg`, `shadow-xs`. Chart cards get `shadow-elevated`.
- Badges: Category tags use chart colors as background, white text. `rounded-md`, 2.5px horizontal padding, sans-serif font-medium.
- Expense rows: Alternating `bg-muted/5` and `bg-background`, hover brightens to `bg-muted/10`. `py-3 px-4` padding. Amounts in mono font, lighter color.

## Motion

- Entrance: Expense list + category breakdown fade in and slide up on page load (`animate-fade-in` then `animate-slide-up` with 0.3s ease-out).
- Hover: Buttons/cards brighten via `transition-smooth`, no bounce. Category tags show pointer cursor.
- Decorative: None. Motion is functional only — reinforces clarity, never ornamental.

## Constraints

- No gradients, no decorative orbs, no glassmorphism. Clarity over decoration.
- Chart colors must be distinct and legible. All chart labels use mono font for precision.
- Category codes consistent across donut, list, and tags. No spontaneous color changes.
- Dark mode inverts lightness values but preserves hue and chroma for color intent.

## Signature Detail

Category color coding extends from donut chart to expense list to category tags, creating a visual language that instantly tells users where their money goes. This semantic color encoding is the app's unforgettable fingerprint.
