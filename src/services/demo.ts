import { day, categories, paidAfter } from "@/lib/finance";
import type { Ledger, Change } from "@/types";
export function demo(): Ledger {
  const items = [
    "Dinner at Zomato",
    "Amazon order",
    "Electricity bill",
    "Uber ride",
    "Apollo Pharmacy",
    "Netflix subscription",
    "Stationery",
    "Grocery shopping",
    "New shoes",
    "Wi-Fi recharge",
    "Petrol",
    "Coffee at Blue Tokai",
    "Mobile recharge",
    "Lunch with friends",
  ];
  const values = [
    640, 1899, 2450, 320, 870, 649, 250, 1560, 1299, 799, 940, 420, 399, 870,
  ];
  const expenses = Array.from({ length: 29 }, (_, i) => ({
    id: String(i),
    date: day(
      -[
        0, 0, 1, 2, 3, 4, 5, 6, 6, 6, 7, 9, 10, 11, 11, 13, 14, 15, 15, 17, 18,
        19, 20, 21, 22, 24, 25, 27, 29,
      ][i],
    ),
    name: items[i % 14],
    category: categories[[0, 1, 2, 3, 4, 5, 6, 0, 1, 2, 3, 0, 2, 0][i % 14]],
    amount: values[i % 14] * 100,
  }));
  return {
    profile: {
      name: "Anshil Chotara",
      email: "anshil@example.com",
      created_at: "2026-03-01",
    },
    expenses,
    loans: [
      {
        id: "1",
        lender: "Anshil Chotara",
        borrower: "Rohan Patel",
        amount: 500000,
        start: day(-12),
        due: day(18),
        bps: 1200,
        paid: 0,
      },
      {
        id: "2",
        lender: "Anshil Chotara",
        borrower: "Priya Shah",
        amount: 350000,
        start: day(-20),
        due: day(4),
        bps: 0,
        paid: 50000,
      },
    ],
  };
}
export function update(data: Ledger, c: Change): Ledger {
  switch (c.type) {
    case "profile":
      return { ...data, profile: c.profile };
    case "loan":
      return { ...data, loans: [c.item, ...data.loans] };
    case "expense":
      return {
        ...data,
        expenses: [c.item, ...data.expenses.filter((x) => x.id !== c.item.id)],
      };
    case "delete":
      return { ...data, [c.group]: data[c.group].filter((x) => x.id !== c.id) };
    case "payment":
      return {
        ...data,
        loans: data.loans.map((l) =>
          l.id === c.id ? { ...l, paid: paidAfter(l, c.amount) } : l,
        ),
      };
  }
}
