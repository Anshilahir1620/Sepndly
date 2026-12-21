"use client";
import { useState } from "react";
import { useSpendly } from "@/providers/Spendly";
import { day, money, paise, quote } from "@/lib/finance";
import Modal from "@/components/Modal";
import type { Loan } from "@/types";
function NewLoan({ close }: { close: () => void }) {
  const { data, save } = useSpendly(),
    [start, set] = useState(day()),
    [due, end] = useState(day(30)),
    [amount, value] = useState(""),
    [rate, percent] = useState("12"),
    [enabled, toggle] = useState(false);
  function calculate() {
    const input = {
      amount: paise(amount),
      start,
      due,
      paid: 0,
      bps: enabled ? paise(rate) : 0,
    };
    return { ...input, ...quote(input) };
  }
  let preview;
  try {
    preview = calculate();
  } catch {}
  return (
    <Modal
      title="Add friend loan"
      label="Save loan"
      close={close}
      submit={async (f) => {
        const lender = String(f.get("lender")).trim(),
          borrower = String(f.get("borrower")).trim();
        if (
          !lender ||
          !borrower ||
          lender.toLowerCase() === borrower.toLowerCase()
        )
          throw Error("Enter two different names.");
        await save({
          type: "loan",
          item: { ...calculate(), id: crypto.randomUUID(), lender, borrower },
        });
      }}
    >
      <label>
        Lender
        <input
          name="lender"
          required
          maxLength={100}
          defaultValue={data.profile.name}
        />
      </label>
      <label>
        Borrower
        <input name="borrower" required maxLength={100} />
      </label>
      <label>
        Amount (₹)
        <input
          required
          name="amount"
          type="number"
          min=".01"
          step=".01"
          value={amount}
          onChange={(e) => value(e.target.value)}
        />
      </label>
      <div className="pair">
        <label>
          Lent on
          <input
            required
            type="date"
            max={day()}
            value={start}
            onChange={(e) => set(e.target.value)}
          />
        </label>
        <label>
          Due date
          <input
            required
            type="date"
            value={due}
            onChange={(e) => end(e.target.value)}
          />
        </label>
      </div>
      <div className="row">
        <label className="row">
          <input
            type="radio"
            name="mode"
            checked={!enabled}
            onChange={() => toggle(false)}
          />
          No interest
        </label>
        <label className="row">
          <input
            type="radio"
            name="mode"
            checked={enabled}
            onChange={() => toggle(true)}
          />
          Add interest
        </label>
      </div>
      {enabled && (
        <label>
          Annual simple interest (%)
          <input
            type="number"
            required
            step=".01"
            min=".01"
            max="100"
            value={rate}
            onChange={(e) => percent(e.target.value)}
          />
          Fixed for the agreed term.
        </label>
      )}
      <output>
        {preview ? (
          <>
            {preview.days} days · Interest {money(preview.interest)}
            <br />
            <b>Total to collect {money(preview.total)}</b>
          </>
        ) : (
          "Enter the amount and a valid term."
        )}
      </output>
    </Modal>
  );
}
export default function Loans() {
  const { data, save } = useSpendly(),
    [add, open] = useState(false),
    [payment, pay] = useState<{ loan: Loan; key: string }>(),
    [del, remove] = useState<Loan>();
  const rows = data.loans.map((l) => ({ ...l, ...quote(l) }));
  return (
    <>
      <div className="row between">
        <h1>Friend loans</h1>
        <button className="primary" onClick={() => open(true)}>
          ＋ Add loan
        </button>
      </div>
      <section className="stats">
        {(["balance", "amount", "paid"] as const).map((k, i) => (
          <article key={k} className={i ? "" : "hero"}>
            <b>{["To collect", "Principal lent", "Received"][i]}</b>
            <h3>{money(rows.reduce((a, l) => a + l[k], 0))}</h3>
          </article>
        ))}
      </section>
      <section>
        {rows.map((l) => (
          <article key={l.id}>
            <div className="row between">
              <h2>
                {l.lender} → {l.borrower}
              </h2>
              <span className="tag">
                {!l.balance ? "Settled" : l.due < day() ? "Overdue" : "Active"}
              </span>
            </div>
            <p>
              {l.start} – {l.due} · {l.bps / 100}% per year
            </p>
            <p>
              {money(l.amount)} + {money(l.interest)} interest ={" "}
              {money(l.total)} · Received {money(l.paid)}
            </p>
            <h3>{money(l.balance)}</h3>
            <div className="row between">
              <b>Remaining to collect</b>
              {l.balance > 0 && (
                <button
                  className="primary"
                  onClick={() => pay({ loan: l, key: crypto.randomUUID() })}
                >
                  Record payment
                </button>
              )}
            </div>
            {!l.paid && (
              <button className="flat red" onClick={() => remove(l)}>
                Delete loan
              </button>
            )}
          </article>
        ))}
        {!rows.length && <article>No loans yet</article>}
      </section>
      {add && <NewLoan close={() => open(false)} />}
      {payment && (
        <Modal
          title={"Payment from " + payment.loan.borrower}
          label="Save payment"
          close={() => pay(undefined)}
          submit={(f) =>
            save({
              type: "payment",
              id: payment.loan.id,
              request_id: payment.key,
              amount: paise(String(f.get("amount"))),
            })
          }
        >
          <label>
            Amount (₹)
            <input
              type="number"
              name="amount"
              required
              min=".01"
              step=".01"
              max={quote(payment.loan).balance / 100}
              defaultValue={quote(payment.loan).balance / 100}
            />
          </label>
        </Modal>
      )}
      {del && (
        <Modal
          title="Delete loan?"
          label="Confirm deletion"
          close={() => remove(undefined)}
          submit={() => save({ type: "delete", group: "loans", id: del.id })}
        >
          {del.borrower} · {money(del.amount)}
        </Modal>
      )}
    </>
  );
}
