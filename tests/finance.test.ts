import test from "node:test";
import assert from "node:assert/strict";
import { quote, paise, paidAfter } from "../src/lib/finance";
import { demo, update } from "../src/services/demo";
const loan = {
  ...demo().loans[0],
  amount: 1000000,
  start: "2026-01-01",
  due: "2026-01-31",
  bps: 1200,
  paid: 0,
};
test("30-day annual simple interest", () =>
  assert.equal(quote(loan).total, 1009863));
test("no interest", () => assert.equal(quote({ ...loan, bps: 0 }).interest, 0));
test("reject zero day term", () =>
  assert.throws(() => quote({ ...loan, due: loan.start })));
test("partial payment", () =>
  assert.equal(quote({ ...loan, paid: 100000 }).balance, 909863));
test("reject overpayment", () => assert.throws(() => paidAfter(loan, 1009864)));
test("paise precision", () => {
  assert.equal(paise("340.01"), 34001);
  assert.throws(() => paise("1.234"));
});
test("loan never changes spending", () => {
  const data = demo();
  assert.deepEqual(
    update(data, { type: "loan", item: loan }).expenses,
    data.expenses,
  );
});
