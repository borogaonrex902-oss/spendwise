import List "mo:core/List";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Order "mo:core/Order";
import Types "../types/expenses";

module {
  public type Expense = Types.Expense;
  public type ExpenseInput = Types.ExpenseInput;
  public type CategoryTotal = Types.CategoryTotal;
  public type ExpenseId = Types.ExpenseId;

  let predefined : [Text] = [
    "Entertainment",
    "Food",
    "Health",
    "Other",
    "Shopping",
    "Transport",
    "Utilities",
  ];

  public func add(
    expenses : List.List<Expense>,
    nextId : Nat,
    input : ExpenseInput,
  ) : (Expense, Nat) {
    let expense : Expense = {
      id = nextId;
      amount = input.amount;
      category = input.category;
      date = input.date;
      description = input.description;
    };
    expenses.add(expense);
    (expense, nextId + 1);
  };

  public func update(
    expenses : List.List<Expense>,
    id : ExpenseId,
    input : ExpenseInput,
  ) : Bool {
    var found = false;
    expenses.mapInPlace(
      func(e) {
        if (e.id == id) {
          found := true;
          { e with amount = input.amount; category = input.category; date = input.date; description = input.description };
        } else {
          e;
        };
      }
    );
    found;
  };

  public func delete(
    expenses : List.List<Expense>,
    id : ExpenseId,
  ) : Bool {
    let before = expenses.size();
    let filtered = expenses.filter(func(e) { e.id != id });
    expenses.clear();
    expenses.append(filtered);
    expenses.size() < before;
  };

  // Parse ISO date "YYYY-MM-DD" and return (year, month) as Int
  func parseYearMonth(date : Text) : ?(Int, Int) {
    let parts = date.split(#char '-').toArray();
    if (parts.size() < 2) return null;
    let yearText = parts[0];
    let monthText = parts[1];
    if (yearText.size() != 4 or monthText.size() != 2) return null;
    let yearOpt = parseNat(yearText);
    let monthOpt = parseNat(monthText);
    switch (yearOpt, monthOpt) {
      case (?y, ?m) { ?(y.toInt(), m.toInt()) };
      case _ { null };
    };
  };

  func parseNat(t : Text) : ?Nat {
    var result : Nat = 0;
    for (c in t.toIter()) {
      let digit = switch (c) {
        case '0' 0; case '1' 1; case '2' 2; case '3' 3; case '4' 4;
        case '5' 5; case '6' 6; case '7' 7; case '8' 8; case '9' 9;
        case _ { return null };
      };
      result := result * 10 + digit;
    };
    ?result;
  };

  public func getByMonth(
    expenses : List.List<Expense>,
    month : Int,
    year : Int,
  ) : [Expense] {
    expenses.filter(func(e) {
      switch (parseYearMonth(e.date)) {
        case (?(y, m)) { y == year and m == month };
        case null { false };
      };
    }).toArray();
  };

  public func getCategoryTotals(
    expenses : List.List<Expense>,
    month : Int,
    year : Int,
  ) : [CategoryTotal] {
    let filtered = getByMonth(expenses, month, year);
    // Accumulate totals per category using a Map
    let totals = Map.empty<Text, (Nat, Nat)>();
    for (e in filtered.values()) {
      switch (totals.get(e.category)) {
        case (?(total, cnt)) {
          totals.add(e.category, (total + e.amount, cnt + 1));
        };
        case null {
          totals.add(e.category, (e.amount, 1));
        };
      };
    };
    let result = totals.entries().toArray().map(
      func(entry) {
        let cat = entry.0;
        let total = entry.1.0;
        let cnt = entry.1.1;
        { category = cat; total = total; count = cnt };
      }
    );
    // Sort by total descending
    result.sort(func(a : CategoryTotal, b : CategoryTotal) : Order.Order {
      if (a.total > b.total) #less
      else if (a.total < b.total) #greater
      else #equal;
    });
  };

  public func getCategories(
    _expenses : List.List<Expense>,
    customCategories : Set.Set<Text>,
  ) : [Text] {
    // Combine predefined + custom, deduplicate, sort alphabetically
    let combined = Set.fromArray(predefined);
    customCategories.forEach(func(c) { combined.add(c) });
    let arr = combined.toArray();
    arr.sort(func(a : Text, b : Text) : Order.Order { a.compare(b) });
  };
};
