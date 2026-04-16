export interface Expense {
  id: bigint;
  amount: bigint;
  category: string;
  date: string;
  description: [] | [string];
}

export interface ExpenseInput {
  amount: bigint;
  category: string;
  date: string;
  description: [] | [string];
}

export interface CategoryTotal {
  category: string;
  total: bigint;
  count: bigint;
}

export interface MonthSummary {
  month: string;
  totalAmount: bigint;
  categoryTotals: CategoryTotal[];
}

export type ViewMonth = { year: number; month: number };
