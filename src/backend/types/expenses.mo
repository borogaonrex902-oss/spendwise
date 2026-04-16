import Common "common";

module {
  public type ExpenseId = Common.ExpenseId;

  public type Expense = {
    id : ExpenseId;
    amount : Nat;
    category : Text;
    date : Text;
    description : ?Text;
  };

  public type ExpenseInput = {
    amount : Nat;
    category : Text;
    date : Text;
    description : ?Text;
  };

  public type CategoryTotal = {
    category : Text;
    total : Nat;
    count : Nat;
  };
};
