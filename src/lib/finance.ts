import type { Loan } from "@/types";
// Demo repository. All amounts are integer paise, dates are Indian calendar dates.
export const day = (offset = 0) =>
  new Date(Date.now() + 19800000 + offset * 86400000)
    .toISOString()
    .slice(0, 10);
export const categories = [
  "Food",
  "Shopping",
  "Bills",
  "Transport",
  "Health",
  "Entertainment",
  "Other",
];
export const money = (p: number) =>
  "₹" +
  (p / 100).toLocaleString("en-IN", {
    minimumFractionDigits: p % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
export function quote({
  amount,
  bps,
  start,
  due,
  paid = 0,
}: Pick<Loan, "amount" | "bps" | "paid" | "start" | "due">) {
  const days = (Date.parse(due) - Date.parse(start)) / 86400000;
  if (!Number.isInteger(days) || days < 1 || days > 3650)
    throw new Error("Choose a term between 1 and 3650 days.");
  const interest = Number(
    (BigInt(amount) * BigInt(bps) * BigInt(days) + 1825000n) / 3650000n,
  );
  return {
    days,
    interest,
    total: amount + interest,
    balance: amount + interest - paid,
  };
}
export function paise(value: string) {
  if (!/^\d{1,10}(\.\d{1,2})?$/.test(value) || Number(value) <= 0)
    throw Error("Enter a positive value with up to two decimal places.");
  return Math.round(Number(value) * 100);
}
export function paidAfter(loan: Loan, amount: number) {
  if (amount <= 0 || amount > quote(loan).balance)
    throw Error("Payment exceeds balance or is invalid.");
  return loan.paid + amount;
}
