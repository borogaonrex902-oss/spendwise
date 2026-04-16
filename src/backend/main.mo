import List "mo:core/List";
import Set "mo:core/Set";
import Types "types/expenses";
import ExpensesApi "mixins/expenses-api";

actor {
  let expenses = List.empty<Types.Expense>();
  let customCategories = Set.empty<Text>();

  include ExpensesApi(expenses, customCategories);
};
