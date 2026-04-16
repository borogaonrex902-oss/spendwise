import type { backendInterface } from "../backend";

const sampleExpenses = [
  {
    id: BigInt(1),
    date: "2026-04-01",
    description: "Grocery run at Whole Foods",
    category: "Food",
    amount: BigInt(8750),
  },
  {
    id: BigInt(2),
    date: "2026-04-03",
    description: "Electric bill",
    category: "Utilities",
    amount: BigInt(12000),
  },
  {
    id: BigInt(3),
    date: "2026-04-05",
    description: "Netflix subscription",
    category: "Entertainment",
    amount: BigInt(1599),
  },
  {
    id: BigInt(4),
    date: "2026-04-07",
    description: "Gas station",
    category: "Transport",
    amount: BigInt(5500),
  },
  {
    id: BigInt(5),
    date: "2026-04-10",
    description: "Doctor visit co-pay",
    category: "Health",
    amount: BigInt(3000),
  },
  {
    id: BigInt(6),
    date: "2026-04-12",
    description: "Amazon purchase",
    category: "Shopping",
    amount: BigInt(4299),
  },
  {
    id: BigInt(7),
    date: "2026-04-14",
    description: "Lunch with colleagues",
    category: "Food",
    amount: BigInt(2800),
  },
];

export const mockBackend: backendInterface = {
  addCustomCategory: async (_name: string) => undefined,

  addExpense: async (input) => ({
    id: BigInt(Date.now()),
    date: input.date,
    description: input.description,
    category: input.category,
    amount: input.amount,
  }),

  deleteExpense: async (_id) => true,

  getMonthSummary: async (_month, _year) => [
    { category: "Food", total: BigInt(11550), count: BigInt(2) },
    { category: "Utilities", total: BigInt(12000), count: BigInt(1) },
    { category: "Entertainment", total: BigInt(1599), count: BigInt(1) },
    { category: "Transport", total: BigInt(5500), count: BigInt(1) },
    { category: "Health", total: BigInt(3000), count: BigInt(1) },
    { category: "Shopping", total: BigInt(4299), count: BigInt(1) },
  ],

  listCategories: async () => [
    "Food",
    "Utilities",
    "Entertainment",
    "Transport",
    "Health",
    "Shopping",
    "Housing",
    "Education",
    "Other",
  ],

  listExpensesByMonth: async (_month, _year) => sampleExpenses,

  updateExpense: async (_id, _input) => true,
};
