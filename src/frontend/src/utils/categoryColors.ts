export interface CategoryColor {
  bg: string;
  text: string;
  iconBg: string;
  dot: string;
  chartColor: string;
}

// chartColor values use CSS var() referencing OKLCH tokens from index.css.
// These resolve at runtime so charts respect both light and dark mode.
// The fallback OKLCH values match the :root token definitions.
const PALETTE: CategoryColor[] = [
  {
    bg: "bg-chart-1/10",
    text: "text-chart-1",
    iconBg: "bg-chart-1",
    dot: "bg-chart-1",
    chartColor: "oklch(var(--chart-1))",
  },
  {
    bg: "bg-chart-2/10",
    text: "text-chart-2",
    iconBg: "bg-chart-2",
    dot: "bg-chart-2",
    chartColor: "oklch(var(--chart-2))",
  },
  {
    bg: "bg-chart-3/10",
    text: "text-chart-3",
    iconBg: "bg-chart-3",
    dot: "bg-chart-3",
    chartColor: "oklch(var(--chart-3))",
  },
  {
    bg: "bg-chart-4/10",
    text: "text-chart-4",
    iconBg: "bg-chart-4",
    dot: "bg-chart-4",
    chartColor: "oklch(var(--chart-4))",
  },
  {
    bg: "bg-chart-5/10",
    text: "text-chart-5",
    iconBg: "bg-chart-5",
    dot: "bg-chart-5",
    chartColor: "oklch(var(--chart-5))",
  },
  {
    bg: "bg-primary/10",
    text: "text-primary",
    iconBg: "bg-primary",
    dot: "bg-primary",
    chartColor: "oklch(var(--primary))",
  },
  {
    bg: "bg-accent/10",
    text: "text-accent-foreground",
    iconBg: "bg-accent",
    dot: "bg-accent",
    chartColor: "oklch(var(--accent))",
  },
  {
    bg: "bg-destructive/10",
    text: "text-destructive",
    iconBg: "bg-destructive",
    dot: "bg-destructive",
    chartColor: "oklch(var(--destructive))",
  },
];

const KNOWN: Record<string, CategoryColor> = {
  Food: PALETTE[0],
  Housing: PALETTE[1],
  Utilities: PALETTE[2],
  Entertainment: PALETTE[3],
  Transport: PALETTE[4],
  Health: PALETTE[5],
  Shopping: PALETTE[6],
  Education: PALETTE[7],
  Travel: PALETTE[0],
  Other: {
    bg: "bg-secondary",
    text: "text-muted-foreground",
    iconBg: "bg-muted-foreground",
    dot: "bg-muted-foreground",
    chartColor: "oklch(var(--muted-foreground))",
  },
};

const _assigned = new Map<string, CategoryColor>();
let _paletteIdx = 0;

export function getCategoryColor(category: string): CategoryColor {
  if (KNOWN[category]) return KNOWN[category];
  if (_assigned.has(category)) return _assigned.get(category)!;
  const color = PALETTE[_paletteIdx % PALETTE.length];
  _paletteIdx++;
  _assigned.set(category, color);
  return color;
}

export const DEFAULT_CATEGORIES = [
  "Food",
  "Housing",
  "Utilities",
  "Entertainment",
  "Transport",
  "Health",
  "Shopping",
  "Education",
  "Travel",
  "Other",
];
