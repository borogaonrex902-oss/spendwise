import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useNavigate } from "@tanstack/react-router";
import { Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  type ExpenseFormInput,
  useAddCustomCategory,
  useAddExpense,
  useListCategories,
} from "../hooks/useBackend";
import { DEFAULT_CATEGORIES, getCategoryColor } from "../utils/categoryColors";

const ADD_CUSTOM_VALUE = "__add_custom__";

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

function formatPreviewAmount(raw: string) {
  const n = Number.parseFloat(raw);
  if (!raw || !Number.isFinite(n)) return "$0.00";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export default function AddExpensePage() {
  const navigate = useNavigate();

  const { data: backendCats = [] } = useListCategories();
  const categories = backendCats.length > 0 ? backendCats : DEFAULT_CATEGORIES;

  const addMutation = useAddExpense();
  const addCustomCategoryMutation = useAddCustomCategory();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(todayStr());
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  // Custom category inline state
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customCatName, setCustomCatName] = useState("");
  const [addingCustomCat, setAddingCustomCat] = useState(false);

  useEffect(() => {
    if (categories.length > 0 && !category) setCategory(categories[0]);
  }, [categories, category]);

  function validate() {
    const e: Record<string, string> = {};
    const amountNum = Number.parseFloat(amount);
    if (!amount || !Number.isFinite(amountNum) || amountNum <= 0)
      e.amount = "Enter a valid positive amount";
    if (!category) e.category = "Select a category";
    if (!date) e.date = "Select a date";
    return e;
  }

  async function handleSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setSubmitting(true);
    try {
      const input: ExpenseFormInput = {
        amount: Number.parseFloat(amount),
        category,
        date,
        description: description.trim() || undefined,
      };
      await addMutation.mutateAsync(input);
      toast.success("Expense added successfully");
      navigate({ to: "/expenses" });
    } catch {
      toast.error("Failed to save expense. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAddCustomCategory() {
    const name = customCatName.trim();
    if (!name) return;
    setAddingCustomCat(true);
    try {
      await addCustomCategoryMutation.mutateAsync(name);
      setCategory(name);
      setShowCustomInput(false);
      setCustomCatName("");
      setErrors((p) => ({ ...p, category: "" }));
      toast.success(`Category "${name}" added`);
    } catch {
      toast.error("Could not add category. Please try again.");
    } finally {
      setAddingCustomCat(false);
    }
  }

  function handleCategoryChange(val: string) {
    if (val === ADD_CUSTOM_VALUE) {
      setShowCustomInput(true);
      return;
    }
    setCategory(val);
    setErrors((p) => ({ ...p, category: "" }));
  }

  const selectedColor = category ? getCategoryColor(category) : null;
  const allCategoryOptions = [...categories, ADD_CUSTOM_VALUE];

  return (
    <div
      className="max-w-lg mx-auto animate-slide-up"
      data-ocid="add_expense.page"
    >
      <div className="mb-6">
        <h1 className="text-budget-header">Add Expense</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Record a new spending transaction
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Live preview card */}
        <div
          data-ocid="add_expense.preview.card"
          className={`flex items-center gap-3 p-4 rounded-xl border transition-smooth ${
            category && selectedColor
              ? `${selectedColor.bg} border-transparent shadow-sm`
              : "bg-card border-dashed border-border"
          }`}
        >
          {category && selectedColor ? (
            <>
              <span
                className={`w-10 h-10 rounded-lg ${selectedColor.iconBg} flex items-center justify-center flex-shrink-0`}
              >
                <span className="text-white text-sm font-bold">
                  {category[0]}
                </span>
              </span>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-sm font-semibold ${selectedColor.text} truncate`}
                >
                  {category}
                </p>
                <p className="text-xs text-muted-foreground">
                  {description.trim() || "No description"}
                </p>
              </div>
              <div className="text-right flex-shrink-0">
                <p
                  className={`font-bold font-mono text-lg ${selectedColor.text}`}
                >
                  {formatPreviewAmount(amount)}
                </p>
                <p className="text-xs text-muted-foreground">{date}</p>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground w-full text-center py-1">
              Fill in the form to see a live preview
            </p>
          )}
        </div>

        <Card className="card-budget">
          <CardHeader className="pb-2 pt-5 px-5">
            <CardTitle className="text-budget-label">
              Transaction Details
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Amount */}
              <div className="space-y-1.5">
                <Label htmlFor="amount" className="text-sm font-medium">
                  Amount
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground font-medium select-none">
                    $
                  </span>
                  <Input
                    id="amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setErrors((p) => ({ ...p, amount: "" }));
                    }}
                    onBlur={() => {
                      const e = validate();
                      setErrors((p) => ({ ...p, amount: e.amount ?? "" }));
                    }}
                    className="pl-7 font-mono"
                    data-ocid="add_expense.amount.input"
                    aria-describedby={
                      errors.amount ? "amount-error" : undefined
                    }
                  />
                </div>
                {errors.amount && (
                  <p
                    id="amount-error"
                    className="text-xs text-destructive"
                    data-ocid="add_expense.amount.field_error"
                  >
                    {errors.amount}
                  </p>
                )}
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="category-trigger"
                  className="text-sm font-medium"
                >
                  Category
                </Label>
                <Select value={category} onValueChange={handleCategoryChange}>
                  <SelectTrigger
                    id="category-trigger"
                    data-ocid="add_expense.category.select"
                    aria-describedby={errors.category ? "cat-error" : undefined}
                  >
                    <SelectValue placeholder="Select category">
                      {category && selectedColor && (
                        <span className="flex items-center gap-2">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${selectedColor.dot}`}
                          />
                          {category}
                        </span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {allCategoryOptions.map((cat) => {
                      if (cat === ADD_CUSTOM_VALUE) {
                        return (
                          <SelectItem
                            key={ADD_CUSTOM_VALUE}
                            value={ADD_CUSTOM_VALUE}
                            data-ocid="add_expense.add_custom_category.button"
                          >
                            <span className="flex items-center gap-2 text-primary font-medium">
                              <Plus className="h-3.5 w-3.5" />
                              Add Custom Category
                            </span>
                          </SelectItem>
                        );
                      }
                      const color = getCategoryColor(cat);
                      return (
                        <SelectItem key={cat} value={cat}>
                          <span className="flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-full ${color.dot}`}
                            />
                            {cat}
                          </span>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                {errors.category && (
                  <p
                    id="cat-error"
                    className="text-xs text-destructive"
                    data-ocid="add_expense.category.field_error"
                  >
                    {errors.category}
                  </p>
                )}

                {/* Inline custom category input */}
                {showCustomInput && (
                  <div
                    data-ocid="add_expense.custom_category.panel"
                    className="flex gap-2 items-center mt-2 animate-fade-in"
                  >
                    <Input
                      data-ocid="add_expense.custom_category.input"
                      placeholder="New category name"
                      value={customCatName}
                      onChange={(e) => setCustomCatName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddCustomCategory();
                        }
                        if (e.key === "Escape") {
                          setShowCustomInput(false);
                          setCustomCatName("");
                        }
                      }}
                      className="flex-1"
                      autoFocus
                      maxLength={40}
                    />
                    <Button
                      type="button"
                      size="sm"
                      data-ocid="add_expense.custom_category.submit_button"
                      disabled={!customCatName.trim() || addingCustomCat}
                      onClick={handleAddCustomCategory}
                    >
                      {addingCustomCat ? "…" : "Add"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      data-ocid="add_expense.custom_category.cancel_button"
                      aria-label="Cancel custom category"
                      onClick={() => {
                        setShowCustomInput(false);
                        setCustomCatName("");
                      }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              {/* Date */}
              <div className="space-y-1.5">
                <Label htmlFor="date" className="text-sm font-medium">
                  Date
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => {
                    setDate(e.target.value);
                    setErrors((p) => ({ ...p, date: "" }));
                  }}
                  onBlur={() => {
                    const e = validate();
                    setErrors((p) => ({ ...p, date: e.date ?? "" }));
                  }}
                  data-ocid="add_expense.date.input"
                  aria-describedby={errors.date ? "date-error" : undefined}
                />
                {errors.date && (
                  <p
                    id="date-error"
                    className="text-xs text-destructive"
                    data-ocid="add_expense.date.field_error"
                  >
                    {errors.date}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-sm font-medium">
                  Description{" "}
                  <span className="text-muted-foreground font-normal">
                    (optional)
                  </span>
                </Label>
                <Input
                  id="description"
                  type="text"
                  placeholder="e.g. Grocery run at Trader Joe's"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={120}
                  data-ocid="add_expense.description.input"
                />
              </div>

              <div className="flex gap-3 pt-1">
                <Button
                  type="submit"
                  className="flex-1"
                  disabled={submitting}
                  data-ocid="add_expense.submit_button"
                >
                  {submitting ? (
                    <span
                      data-ocid="add_expense.loading_state"
                      className="flex items-center gap-2"
                    >
                      <span className="h-3.5 w-3.5 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin" />
                      Saving…
                    </span>
                  ) : (
                    "Save Expense"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate({ to: "/expenses" })}
                  data-ocid="add_expense.cancel_button"
                >
                  Cancel
                </Button>
              </div>

              {addMutation.isError && (
                <p
                  className="text-xs text-destructive text-center"
                  data-ocid="add_expense.error_state"
                >
                  Something went wrong. Please try again.
                </p>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
