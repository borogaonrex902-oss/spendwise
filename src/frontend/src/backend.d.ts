import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface CategoryTotal {
    total: bigint;
    count: bigint;
    category: string;
}
export interface ExpenseInput {
    date: string;
    description?: string;
    category: string;
    amount: bigint;
}
export interface Expense {
    id: ExpenseId;
    date: string;
    description?: string;
    category: string;
    amount: bigint;
}
export type ExpenseId = bigint;
export interface backendInterface {
    addCustomCategory(name: string): Promise<void>;
    addExpense(input: ExpenseInput): Promise<Expense>;
    deleteExpense(id: ExpenseId): Promise<boolean>;
    getMonthSummary(month: bigint, year: bigint): Promise<Array<CategoryTotal>>;
    listCategories(): Promise<Array<string>>;
    listExpensesByMonth(month: bigint, year: bigint): Promise<Array<Expense>>;
    updateExpense(id: ExpenseId, input: ExpenseInput): Promise<boolean>;
}
