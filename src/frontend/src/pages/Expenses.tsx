import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type ExpenseFormInput,
  useDeleteExpense,
  useListCategories,
  useListExpensesByMonth,
  useUpdateExpense,
} from "../hooks/useBackend";
import type { Expense } from "../types";
import { DEFAULT_CATEGORIES, getCategoryColor } from "../utils/categoryColors";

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

// ─── Edit Modal ───────────────────────────────────────────────────────────────

interface EditModalProps {
  expense: Expense;
  categories: string[];
  open: boolean;
  onClose: () => void;
}

function EditExpenseModal({
  expense,
  categories,
  open,
  onClose,
}: EditModalProps) {
  const updateMut = useUpdateExpense();

  const [amount, setAmount] = useState(() =>
    (Number(expense.amount) / 100).toFixed(2),
  );
  const [category, setCategory] = useState(expense.category);
  const [date, setDate] = useState(expense.date);
  const [description, setDescription] = useState(expense.description[0] ?? "");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const catList = categories.length > 0 ? categories : DEFAULT_CATEGORIES;
  const selectedColor = getCategoryColor(category);

  function validate() {
    const e: Record<string, string> = {};
    const n = Number.parseFloat(amount);
    if (!amount || !Number.isFinite(n) || n <= 0)
      e.amount = "Enter a valid positive amount";
    if (!category) e.category = "Select a category";
    if (!date) e.date = "Select a date";
    return e;
  }

  async function handleSave() {
    const e = validate();
    setFieldErrors(e);
    if (Object.keys(e).length > 0) return;

    setSaving(true);
    try {
      const input: ExpenseFormInput = {
        amount: Number.parseFloat(amount),
        category,
        date,
        description: description.trim() || undefined,
      };
      await updateMut.mutateAsync({ id: expense.id, input });
      toast.success("Expense updated");
      onClose();
    } catch {
      toast.error("Failed to update expense");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="sm:max-w-md" data-ocid="expense.edit.dialog">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Amount */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-amount" className="text-sm font-medium">
              Amount
            </Label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium">
                $
              </span>
              <Input
                id="edit-amount"
                type="number"
                step="0.01"
                min="0"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  setFieldErrors((p) => ({ ...p, amount: "" }));
                }}
                onBlur={() => {
                  const e = validate();
                  setFieldErrors((p) => ({ ...p, amount: e.amount ?? "" }));
                }}
                className="pl-7 font-mono"
                data-ocid="expense.edit.amount.input"
              />
            </div>
            {fieldErrors.amount && (
              <p
                className="text-xs text-destructive"
                data-ocid="expense.edit.amount.field_error"
              >
                {fieldErrors.amount}
              </p>
            )}
          </div>

          {/* Category */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-category" className="text-sm font-medium">
              Category
            </Label>
            <Select
              value={category}
              onValueChange={(v) => {
                setCategory(v);
                setFieldErrors((p) => ({ ...p, category: "" }));
              }}
            >
              <SelectTrigger
                id="edit-category"
                data-ocid="expense.edit.category.select"
              >
                <SelectValue>
                  <span className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${selectedColor.dot}`}
                    />
                    {category}
                  </span>
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {catList.map((cat) => {
                  const c = getCategoryColor(cat);
                  return (
                    <SelectItem key={cat} value={cat}>
                      <span className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${c.dot}`} />
                        {cat}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            {fieldErrors.category && (
              <p
                className="text-xs text-destructive"
                data-ocid="expense.edit.category.field_error"
              >
                {fieldErrors.category}
              </p>
            )}
          </div>

          {/* Date */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-date" className="text-sm font-medium">
              Date
            </Label>
            <Input
              id="edit-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setFieldErrors((p) => ({ ...p, date: "" }));
              }}
              data-ocid="expense.edit.date.input"
            />
            {fieldErrors.date && (
              <p
                className="text-xs text-destructive"
                data-ocid="expense.edit.date.field_error"
              >
                {fieldErrors.date}
              </p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="edit-description" className="text-sm font-medium">
              Description{" "}
              <span className="text-muted-foreground font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="resize-none"
              placeholder="e.g. Grocery run at Trader Joe's"
              data-ocid="expense.edit.description.textarea"
            />
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            data-ocid="expense.edit.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            data-ocid="expense.edit.save_button"
          >
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Expense Row ──────────────────────────────────────────────────────────────

interface ExpenseRowProps {
  expense: Expense;
  index: number;
  onRequestEdit: (exp: Expense) => void;
}

function ExpenseRow({ expense, index, onRequestEdit }: ExpenseRowProps) {
  const color = getCategoryColor(expense.category);
  const deleteMut = useDeleteExpense();

  async function handleDelete() {
    try {
      await deleteMut.mutateAsync(expense.id);
      toast.success("Expense deleted");
    } catch {
      toast.error("Failed to delete expense");
    }
  }

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 border-b border-border last:border-0 group hover:bg-secondary/50 transition-smooth"
      data-ocid={`expense.item.${index}`}
    >
      <span
        className={`w-9 h-9 rounded-lg ${color.iconBg} flex items-center justify-center shrink-0`}
        aria-hidden="true"
      >
        <span className="text-white text-sm font-bold">
          {expense.category[0]}
        </span>
      </span>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground truncate">
          {expense.description[0] ?? expense.category}
        </p>
        <p className="text-xs text-muted-foreground">{expense.date}</p>
      </div>

      <span
        className={`category-tag ${color.bg} ${color.text} shrink-0 hidden sm:inline-flex`}
      >
        {expense.category}
      </span>

      <span className="text-sm font-bold text-foreground font-mono shrink-0">
        {formatCents(expense.amount)}
      </span>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-smooth shrink-0">
        <Button
          variant="ghost"
          size="icon"
          className="w-8 h-8"
          onClick={() => onRequestEdit(expense)}
          data-ocid={`expense.edit_button.${index}`}
          aria-label="Edit expense"
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 hover:text-destructive"
              data-ocid={`expense.delete_button.${index}`}
              aria-label="Delete expense"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent data-ocid="expense.delete.dialog">
            <AlertDialogHeader>
              <AlertDialogTitle>Delete expense?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently remove "
                {expense.description[0] ?? expense.category}" from your records.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel data-ocid="expense.delete.cancel_button">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                data-ocid="expense.delete.confirm_button"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function ExpensesPage() {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth() + 1);
  const [filterCat, setFilterCat] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [editTarget, setEditTarget] = useState<Expense | null>(null);

  const { data: expenses = [], isLoading } = useListExpensesByMonth(
    viewYear,
    viewMonth,
  );
  const { data: backendCats = [] } = useListCategories();
  const categories = backendCats.length > 0 ? backendCats : DEFAULT_CATEGORIES;

  function prevMonth() {
    if (viewMonth === 1) {
      setViewYear((y) => y - 1);
      setViewMonth(12);
    } else setViewMonth((m) => m - 1);
  }

  function nextMonth() {
    const atCurrent =
      viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;
    if (atCurrent) return;
    if (viewMonth === 12) {
      setViewYear((y) => y + 1);
      setViewMonth(1);
    } else setViewMonth((m) => m + 1);
  }

  const isCurrentMonth =
    viewYear === now.getFullYear() && viewMonth === now.getMonth() + 1;

  const presentCategories = [
    "All",
    ...Array.from(new Set(expenses.map((e) => e.category))).sort(),
  ];

  const filtered = expenses
    .filter((e) => filterCat === "All" || e.category === filterCat)
    .filter((e) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (e.description[0] ?? "").toLowerCase().includes(q) ||
        e.category.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalFiltered = filtered.reduce((sum, e) => sum + e.amount, 0n);

  return (
    <div className="space-y-6 animate-slide-up" data-ocid="expenses.page">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-budget-header">Expenses</h1>
          <p className="text-muted-foreground text-sm mt-1">
            All transactions for the selected month
          </p>
        </div>
        <Link to="/add" data-ocid="expenses.add_expense.primary_button">
          <Button className="gap-2">
            <PlusCircle className="w-4 h-4" />
            <span className="hidden sm:inline">Add Expense</span>
          </Button>
        </Link>
      </div>

      {/* Month Selector */}
      <div
        className="flex items-center gap-3"
        data-ocid="expenses.month_selector"
      >
        <Button
          variant="outline"
          size="icon"
          onClick={prevMonth}
          data-ocid="expenses.prev_month.button"
          aria-label="Previous month"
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
          data-ocid="expenses.next_month.button"
          aria-label="Next month"
        >
          <ChevronRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Search + Category filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <Input
            type="search"
            placeholder="Search by description or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-9"
            data-ocid="expenses.search_input"
            aria-label="Search expenses"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-smooth"
              aria-label="Clear search"
              data-ocid="expenses.search_clear.button"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {!isLoading && presentCategories.length > 1 && (
          <div
            className="flex flex-wrap gap-2"
            data-ocid="expenses.category.tab"
            role="tablist"
          >
            {presentCategories.map((cat) => {
              const color = cat !== "All" ? getCategoryColor(cat) : null;
              const isActive = filterCat === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilterCat(cat)}
                  data-ocid={`expenses.filter.${cat.toLowerCase()}.tab`}
                  className={`category-tag transition-smooth border ${
                    isActive
                      ? color
                        ? `${color.bg} ${color.text} border-current`
                        : "bg-primary/10 text-primary border-primary/30"
                      : "bg-secondary text-muted-foreground border-transparent hover:bg-muted"
                  }`}
                >
                  {color && (
                    <span className={`w-2 h-2 rounded-full ${color.dot}`} />
                  )}
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="space-y-2" data-ocid="expenses.loading_state">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="card-budget" data-ocid="expenses.empty_state">
          <CardContent className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
              <Search className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="text-center space-y-1">
              <p className="font-semibold text-foreground">No expenses found</p>
              <p className="text-sm text-muted-foreground">
                {search
                  ? `No results for "${search}"`
                  : filterCat !== "All"
                    ? `No ${filterCat} expenses this month`
                    : "Start tracking by adding your first expense"}
              </p>
            </div>
            {filterCat === "All" && !search && (
              <Link to="/add">
                <Button data-ocid="expenses.empty_add.primary_button">
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Add Expense
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card className="card-budget overflow-hidden" data-ocid="expenses.list">
          {filtered.map((exp, i) => (
            <ExpenseRow
              key={Number(exp.id)}
              expense={exp}
              index={i + 1}
              onRequestEdit={setEditTarget}
            />
          ))}
          <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-t border-border">
            <span className="text-sm font-semibold text-foreground">
              {filterCat === "All" && !search
                ? "Total"
                : filterCat !== "All" && !search
                  ? `${filterCat} total`
                  : "Filtered total"}
            </span>
            <span className="text-sm font-bold text-foreground font-mono">
              {formatCents(totalFiltered)}
            </span>
          </div>
        </Card>
      )}

      {/* Edit Modal */}
      {editTarget && (
        <EditExpenseModal
          expense={editTarget}
          categories={categories}
          open={!!editTarget}
          onClose={() => setEditTarget(null)}
        />
      )}
    </div>
  );
}
