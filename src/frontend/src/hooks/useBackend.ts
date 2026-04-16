import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type { CategoryTotal, Expense, MonthSummary } from "../types";

type RawExpense = {
  id: bigint;
  amount: bigint;
  category: string;
  date: string;
  description?: string;
};

type RawExpenseInput = {
  amount: bigint;
  category: string;
  date: string;
  description?: string;
};

type BackendActor = {
  listExpensesByMonth: (month: bigint, year: bigint) => Promise<RawExpense[]>;
  getMonthSummary: (month: bigint, year: bigint) => Promise<CategoryTotal[]>;
  listCategories: () => Promise<string[]>;
  addExpense: (input: RawExpenseInput) => Promise<RawExpense>;
  updateExpense: (id: bigint, input: RawExpenseInput) => Promise<boolean>;
  deleteExpense: (id: bigint) => Promise<boolean>;
  addCustomCategory: (name: string) => Promise<void>;
};

export interface ExpenseFormInput {
  amount: number;
  category: string;
  date: string;
  description?: string;
}

function toExpense(raw: RawExpense): Expense {
  return {
    id: raw.id,
    amount: raw.amount,
    category: raw.category,
    date: raw.date,
    description: raw.description ? [raw.description] : [],
  };
}

function useBackendActor() {
  return useActor(createActor);
}

export function useListExpensesByMonth(year: number, month: number) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<Expense[]>({
    queryKey: ["expenses", year, month],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as BackendActor)
        .listExpensesByMonth(BigInt(month), BigInt(year))
        .then((r) => r.map(toExpense));
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetMonthSummary(year: number, month: number) {
  const { actor, isFetching } = useBackendActor();
  return useQuery<MonthSummary | null>({
    queryKey: ["summary", year, month],
    queryFn: async () => {
      if (!actor) return null;
      const totals = await (actor as unknown as BackendActor).getMonthSummary(
        BigInt(month),
        BigInt(year),
      );
      const totalAmount = totals.reduce((sum, t) => sum + t.total, BigInt(0));
      return {
        month: `${year}-${String(month).padStart(2, "0")}`,
        totalAmount,
        categoryTotals: totals,
      };
    },
    enabled: !!actor && !isFetching,
  });
}

export function useListCategories() {
  const { actor, isFetching } = useBackendActor();
  return useQuery<string[]>({
    queryKey: ["categories"],
    queryFn: async () => {
      if (!actor) return [];
      return (actor as unknown as BackendActor).listCategories();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddExpense() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: ExpenseFormInput) => {
      if (!actor) throw new Error("Not connected");
      const raw: RawExpenseInput = {
        amount: BigInt(Math.round(input.amount * 100)),
        category: input.category,
        date: input.date,
        description: input.description || undefined,
      };
      return (actor as unknown as BackendActor).addExpense(raw);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}

export function useUpdateExpense() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      input,
    }: {
      id: bigint;
      input: ExpenseFormInput;
    }) => {
      if (!actor) throw new Error("Not connected");
      const raw: RawExpenseInput = {
        amount: BigInt(Math.round(input.amount * 100)),
        category: input.category,
        date: input.date,
        description: input.description || undefined,
      };
      return (actor as unknown as BackendActor).updateExpense(id, raw);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}

export function useDeleteExpense() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      return (actor as unknown as BackendActor).deleteExpense(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["expenses"] });
      qc.invalidateQueries({ queryKey: ["summary"] });
    },
  });
}

export function useAddCustomCategory() {
  const { actor } = useBackendActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (name: string) => {
      if (!actor) throw new Error("Not connected");
      return (actor as unknown as BackendActor).addCustomCategory(name);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}
