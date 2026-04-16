import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, PlusCircle, Wallet } from "lucide-react";
import { useState } from "react";
import {
  useGetMonthSummary,
  useListExpensesByMonth,
} from "../hooks/useBackend";
import type { CategoryTotal } from "../types";
import { getCategoryColor } from "../utils/categoryColors";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function formatCents(n: bigint): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(n) / 100);
}

function DonutChart({
  totals,
  total,
}: {
  totals: CategoryTotal[];
  total: bigint;
}) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2;
  const r = 86;
  const innerR = 54;
  const totalNum = Number(total);
  const [hovered, setHovered] = useState<string | null>(null);

  if (totalNum === 0) return null;

  const slices: {
    category: string;
    pct: number;
    color: string;
    startAngle: number;
    endAngle: number;
    midAngle: number;
  }[] = [];

  let currentAngle = -Math.PI / 2;
  for (const ct of totals) {
    const pct = Number(ct.total) / totalNum;
    const sweep = pct * 2 * Math.PI;
    const midAngle = currentAngle + sweep / 2;
    slices.push({
      category: ct.category,
      pct,
      color: getCategoryColor(ct.category).chartColor,
      startAngle: currentAngle,
      endAngle: currentAngle + sweep,
      midAngle,
    });
    currentAngle += sweep;
  }

  function polarToXY(angle: number, radius: number) {
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  }

  function describeArc(
    startAngle: number,
    endAngle: number,
    outerR: number,
    innerRadius: number,
  ) {
    const start = polarToXY(startAngle, outerR);
    const end = polarToXY(endAngle, outerR);
    const innerStart = polarToXY(startAngle, innerRadius);
    const innerEnd = polarToXY(endAngle, innerRadius);
    const large = endAngle - startAngle > Math.PI ? 1 : 0;
    return [
      `M ${start.x} ${start.y}`,
      `A ${outerR} ${outerR} 0 ${large} 1 ${end.x} ${end.y}`,
      `L ${innerEnd.x} ${innerEnd.y}`,
      `A ${innerRadius} ${innerRadius} 0 ${large} 0 ${innerStart.x} ${innerStart.y}`,
      "Z",
    ].join(" ");
  }

  const hoveredSlice = slices.find((s) => s.category === hovered);

  return (
    <div className="relative flex items-center justify-center">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label="Spending donut chart"
        role="img"
        style={{ overflow: "visible" }}
      >
        <title>Spending donut chart</title>
        {slices.map((s) => {
          const isHovered = hovered === s.category;
          const outerRadius = isHovered ? r + 5 : r;
          return (
            <path
              key={s.category}
              d={describeArc(s.startAngle, s.endAngle, outerRadius, innerR)}
              fill={s.color}
              opacity={hovered && !isHovered ? 0.55 : 0.92}
              onMouseEnter={() => setHovered(s.category)}
              onMouseLeave={() => setHovered(null)}
              className="cursor-pointer transition-all duration-200"
            />
          );
        })}
        <circle cx={cx} cy={cy} r={innerR - 1} className="fill-card" />
        {hoveredSlice ? (
          <>
            <text
              x={cx}
              y={cy - 8}
              textAnchor="middle"
              className="fill-foreground"
              style={{ fontSize: "11px", fontWeight: 600 }}
            >
              {hoveredSlice.category}
            </text>
            <text
              x={cx}
              y={cy + 10}
              textAnchor="middle"
              className="fill-foreground"
              style={{ fontSize: "15px", fontWeight: 700 }}
            >
              {Math.round(hoveredSlice.pct * 100)}%
            </text>
          </>
        ) : (
          <text
            x={cx}
            y={cy + 6}
            textAnchor="middle"
            className="fill-muted-foreground"
            style={{ fontSize: "11px" }}
          >
            hover to explore
          </text>
        )}
      </svg>
    </div>
  );
}

function CategoryCard({
  ct,
  total,
  index,
}: {
  ct: CategoryTotal;
  total: bigint;
  index: number;
}) {
  const color = getCategoryColor(ct.category);
  const pct =
    total > 0n ? Math.round((Number(ct.total) / Number(total)) * 100) : 0;
  return (
    <Card
      className="card-budget hover:shadow-elevated transition-smooth cursor-default group"
      data-ocid={`category.item.${index}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <span
            className={`w-9 h-9 rounded-lg ${color.iconBg} flex items-center justify-center shrink-0`}
          >
            <span className="text-white text-sm font-bold select-none">
              {ct.category[0]}
            </span>
          </span>
          <span className="font-semibold text-sm text-foreground truncate flex-1 min-w-0">
            {ct.category}
          </span>
          <span
            className={`text-xs font-bold px-2 py-0.5 rounded-full ${color.bg} ${color.text} shrink-0`}
          >
            {pct}%
          </span>
        </div>
        <p className="text-2xl font-bold text-foreground font-mono leading-none">
          {formatCents(ct.total)}
        </p>
        <p className="text-xs text-muted-foreground mt-1.5">
          {Number(ct.count)} transaction{Number(ct.count) !== 1 ? "s" : ""}
        </p>
        <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
          <div
            className={`h-full rounded-full ${color.dot} transition-all duration-500`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);

  const summaryQ = useGetMonthSummary(viewYear, viewMonth);
  const expensesQ = useListExpensesByMonth(viewYear, viewMonth);

  function prevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    const isCurrentOrFuture =
      viewYear > now.getFullYear() ||
      (viewYear === now.getFullYear() && viewMonth >= now.getMonth() + 1);
    if (isCurrentOrFuture) return;
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else setViewMonth((m) => m + 1);
  }

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;
  const summary = summaryQ.data;
  const totals = summary?.categoryTotals ?? [];
  const grandTotal = summary?.totalAmount ?? 0n;

  const recentExpenses = (expensesQ.data ?? [])
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5);

  return (
    <div className="space-y-6" data-ocid="dashboard.page">
      {/* Page header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-budget-header">Dashboard</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Your monthly spending at a glance
          </p>
        </div>
        <Link to="/add" data-ocid="dashboard.add_expense.primary_button">
          <Button className="gap-2 shadow-xs">
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Add Expense</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </Link>
      </div>

      {/* Month selector */}
      <div
        className="flex items-center gap-3"
        data-ocid="dashboard.month_selector"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={prevMonth}
          data-ocid="dashboard.prev_month.button"
          aria-label="Previous month"
          className="shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </Button>
        <span className="font-semibold text-foreground min-w-[160px] text-center">
          {MONTH_NAMES[viewMonth - 1]} {viewYear}
        </span>
        <Button
          variant="outline"
          size="icon"
          onClick={nextMonth}
          disabled={isCurrentMonth}
          data-ocid="dashboard.next_month.button"
          aria-label="Next month"
          className="shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Loading state */}
      {summaryQ.isLoading && (
        <div className="space-y-4" data-ocid="dashboard.loading_state">
          <div className="grid gap-4 sm:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-24 rounded-lg" />
            ))}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <Skeleton className="h-64 rounded-lg" />
            <Skeleton className="h-64 rounded-lg" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-lg" />
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!summaryQ.isLoading && totals.length === 0 && (
        <Card className="card-budget" data-ocid="dashboard.empty_state">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Wallet className="w-8 h-8 text-primary opacity-60" />
            </div>
            <div className="text-center">
              <p className="font-semibold text-lg text-foreground">
                No expenses this month
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                Start tracking your spending by adding your first expense for{" "}
                {MONTH_NAMES[viewMonth - 1]}.
              </p>
            </div>
            <Link to="/add">
              <Button
                className="gap-2"
                data-ocid="dashboard.empty_add.primary_button"
              >
                <PlusCircle className="w-4 h-4" />
                Add First Expense
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}

      {/* Main content */}
      {!summaryQ.isLoading && totals.length > 0 && (
        <>
          {/* Summary stats */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Card className="card-budget">
              <CardHeader className="pb-1 pt-4 px-4">
                <CardTitle className="text-budget-label">Total Spent</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p
                  className="text-3xl font-bold text-foreground font-mono leading-none"
                  data-ocid="dashboard.total_spent"
                >
                  {formatCents(grandTotal)}
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  {MONTH_NAMES[viewMonth - 1]} {viewYear}
                </p>
              </CardContent>
            </Card>
            <Card className="card-budget">
              <CardHeader className="pb-1 pt-4 px-4">
                <CardTitle className="text-budget-label">Categories</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-3xl font-bold text-foreground leading-none">
                  {totals.length}
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  spending categories
                </p>
              </CardContent>
            </Card>
            <Card className="card-budget">
              <CardHeader className="pb-1 pt-4 px-4">
                <CardTitle className="text-budget-label">
                  Transactions
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <p className="text-3xl font-bold text-foreground leading-none">
                  {(expensesQ.data ?? []).length}
                </p>
                <p className="text-xs text-muted-foreground mt-1.5">
                  this month
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Donut chart + legend */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="card-budget flex flex-col items-center justify-center py-6 gap-4">
              <DonutChart totals={totals} total={grandTotal} />
              {/* Chart legend */}
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 px-4 pb-2">
                {totals.map((ct) => {
                  const color = getCategoryColor(ct.category);
                  return (
                    <div
                      key={ct.category}
                      className="flex items-center gap-1.5 text-xs text-foreground"
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`}
                      />
                      {ct.category}
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="card-budget">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-budget-label">
                  Breakdown by Category
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-3">
                {totals.map((ct) => {
                  const color = getCategoryColor(ct.category);
                  const pct =
                    grandTotal > 0n
                      ? Math.round(
                          (Number(ct.total) / Number(grandTotal)) * 100,
                        )
                      : 0;
                  return (
                    <div key={ct.category} className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-2.5 h-2.5 rounded-full shrink-0 ${color.dot}`}
                        />
                        <span className="text-sm text-foreground flex-1 truncate min-w-0 font-medium">
                          {ct.category}
                        </span>
                        <span className="text-xs text-muted-foreground font-mono shrink-0">
                          {pct}%
                        </span>
                        <span className="text-sm font-bold text-foreground font-mono w-24 text-right shrink-0">
                          {formatCents(ct.total)}
                        </span>
                      </div>
                      <div className="ml-5 h-1 rounded-full bg-secondary overflow-hidden">
                        <div
                          className={`h-full rounded-full ${color.dot} transition-all duration-500`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>

          {/* Category cards grid */}
          <div>
            <h2 className="text-budget-section mb-4">By Category</h2>
            <div
              className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              data-ocid="category.list"
            >
              {totals.map((ct, i) => (
                <CategoryCard
                  key={ct.category}
                  ct={ct}
                  total={grandTotal}
                  index={i + 1}
                />
              ))}
            </div>
          </div>

          {/* Recent transactions */}
          {recentExpenses.length > 0 && (
            <div data-ocid="recent.section">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-budget-section">Recent Transactions</h2>
                <Link
                  to="/expenses"
                  className="text-sm text-primary hover:underline transition-smooth font-medium"
                  data-ocid="recent.view_all.link"
                >
                  View all
                </Link>
              </div>
              <Card className="card-budget overflow-hidden">
                <CardContent className="p-0">
                  {recentExpenses.map((exp, i) => {
                    const color = getCategoryColor(exp.category);
                    return (
                      <div
                        key={Number(exp.id)}
                        data-ocid={`recent.item.${i + 1}`}
                        className="flex items-center gap-3 px-4 py-3.5 border-b border-border last:border-0 hover:bg-muted/40 transition-smooth"
                      >
                        <span
                          className={`w-9 h-9 rounded-lg ${color.iconBg} flex items-center justify-center shrink-0`}
                        >
                          <span className="text-white text-xs font-bold">
                            {exp.category[0]}
                          </span>
                        </span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate">
                            {exp.description[0] ?? exp.category}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {exp.date}
                          </p>
                        </div>
                        <span
                          className={`category-tag ${color.bg} ${color.text} shrink-0`}
                        >
                          {exp.category}
                        </span>
                        <span className="text-sm font-bold text-foreground font-mono shrink-0">
                          {formatCents(exp.amount)}
                        </span>
                      </div>
                    );
                  })}
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
}
