export type Expense = {
  id: string;
  date: string;
  category: string;
  name: string;
  amount: number;
};
export type Loan = {
  id: string;
  lender: string;
  borrower: string;
  start: string;
  due: string;
  amount: number;
  bps: number;
  paid: number;
};
export type Profile = {
  name: string;
  email: string;
  city?: string;
  phone?: string;
  photo_url?: string;
  created_at: string;
};
export type Ledger = { profile: Profile; expenses: Expense[]; loans: Loan[] };
export type Change =
  | { type: "expense"; item: Expense; edit: boolean }
  | { type: "loan"; item: Loan }
  | { type: "delete"; group: "expenses" | "loans"; id: string }
  | { type: "payment"; id: string; amount: number; request_id: string }
  | { type: "profile"; previous?: string; profile: Profile };
