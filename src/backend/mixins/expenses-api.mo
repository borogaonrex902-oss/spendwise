import List "mo:core/List";
import Set "mo:core/Set";
import Types "../types/expenses";
import ExpensesLib "../lib/expenses";

mixin (
  expenses : List.List<Types.Expense>,
  customCategories : Set.Set<Text>,
) {
  var nextExpenseId : Nat = 0;

  public func addExpense(input : Types.ExpenseInput) : async Types.Expense {
    let (expense, newId) = ExpensesLib.add(expenses, nextExpenseId, input);
    nextExpenseId := newId;
    expense;
  };

  public func updateExpense(id : Types.ExpenseId, input : Types.ExpenseInput) : async Bool {
    ExpensesLib.update(expenses, id, input);
  };

  public func deleteExpense(id : Types.ExpenseId) : async Bool {
    ExpensesLib.delete(expenses, id);
  };

  public query func listExpensesByMonth(month : Int, year : Int) : async [Types.Expense] {
    ExpensesLib.getByMonth(expenses, month, year);
  };

  public func addCustomCategory(name : Text) : async () {
    customCategories.add(name);
  };

  public query func listCategories() : async [Text] {
    ExpensesLib.getCategories(expenses, customCategories);
  };

  public query func getMonthSummary(month : Int, year : Int) : async [Types.CategoryTotal] {
    ExpensesLib.getCategoryTotals(expenses, month, year);
  };
};
