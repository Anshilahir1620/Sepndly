"use client";
import { useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, Wallet, Users, ChartPie } from "lucide-react";
import { useSpendly } from "@/providers/Spendly";
import { categories, day, money, paise, quote } from "@/lib/finance";
import Modal from "@/components/Modal";
import Savings from "./Savings";
import type { Expense } from "@/types";
import Analytics, { groups } from "./Analytics";
export default function Expenses({ overview = false }: { overview?: boolean }) {
  const { data, save } = useSpendly(),
    [from, start] = useState(day(-29)),
    [to, end] = useState(day()),
    [cat, filter] = useState(""),
    [page, jump] = useState(0),
    [edit, open] = useState<Expense | null>(),
    [del, remove] = useState<Expense>();
  const rows = data.expenses
      .filter(
        (e) => e.date >= from && e.date <= to && (!cat || e.category === cat),
      )
      .sort((a, b) => b.date.localeCompare(a.date)),
    best = groups(rows)[0],
    size = overview ? 5 : 8,
    current = Math.min(page, Math.max(0, Math.ceil(rows.length / size) - 1));
  const options = categories.map((c) => <option key={c}>{c}</option>);
  return (
    <>
      <div className="row between top">
        <div>
          <h1>{overview ? "Overview" : "Expenses"}</h1>
          <p>Welcome back, {data.profile.name.split(" ")[0]}.</p>
        </div>
        <button className="primary" onClick={() => open(null)}>
          ＋ Add expense
        </button>
      </div>
      {overview && (
        <Savings key={data.profile.email} email={data.profile.email} />
      )}
      <div className="row filters">
        <label>
          From
          <input
            type="date"
            value={from}
            max={to}
            onChange={(e) => {
              if (e.target.value && e.target.value <= to) start(e.target.value);
              jump(0);
            }}
          />
        </label>
        <label>
          To
          <input
            type="date"
            value={to}
            min={from}
            max={day()}
            onChange={(e) => {
              if (e.target.value >= from && e.target.value <= day())
                end(e.target.value);
              jump(0);
            }}
          />
        </label>
        {!overview && (
          <label>
            Category
            <select
              value={cat}
              onChange={(e) => {
                filter(e.target.value);
                jump(0);
              }}
            >
              <option value="">All categories</option>
              {options}
            </select>
          </label>
        )}
      </div>
      {overview && (
        <section className="stats">
          <article className="hero">
            <b className="row">
              <Wallet />
              Total spent
            </b>
            <h3>{money(rows.reduce((a, e) => a + e.amount, 0))}</h3>
            {rows.length} transactions
          </article>
          <article>
            <b className="row">
              <ChartPie />
              Top category
            </b>
            <h3>{best?.name || "—"}</h3>
            {best && money(best.amount)}
          </article>
          <article>
            <b className="row">
              <Users />
              To collect
            </b>
            <h3>
              {money(data.loans.reduce((a, l) => a + quote(l).balance, 0))}
            </h3>
            <Link href="/loans">View loans →</Link>
          </article>
        </section>
      )}
      <section>
        <article>
          <div className="row between">
            <h2>{overview ? "Recent transactions" : "Transaction history"}</h2>
            {overview && <Link href="/expenses">View all →</Link>}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  {["Description", "Category", "Date", "Amount", "Actions"].map(
                    (t) => (
                      <th key={t}>{t}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {rows.slice(current * size, current * size + size).map((e) => (
                  <tr key={e.id}>
                    <td>
                      <b>{e.name || e.category}</b>
                    </td>
                    <td>
                      <span className="tag">{e.category}</span>
                    </td>
                    <td>{e.date}</td>
                    <td>
                      <b>{money(e.amount)}</b>
                    </td>
                    <td>
                      <div className="row">
                        <button
                          aria-label="Edit"
                          className="flat"
                          onClick={() => open(e)}
                        >
                          <Pencil />
                        </button>
                        <button
                          aria-label="Delete"
                          className="flat red"
                          onClick={() => remove(e)}
                        >
                          <Trash2 />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!rows.length && <p className="empty">No matching expenses</p>}
          {!overview && rows.length > size && (
            <div className="row between filters">
              <button disabled={!current} onClick={() => jump(current - 1)}>
                Previous
              </button>
              {current + 1} / {Math.ceil(rows.length / size)}
              <button
                disabled={(current + 1) * size >= rows.length}
                onClick={() => jump(current + 1)}
              >
                Next
              </button>
            </div>
          )}
        </article>
      </section>
      <Analytics items={rows} from={from} to={to} />
      {edit !== undefined && (
        <Modal
          title={edit ? "Edit expense" : "Add expense"}
          label="Save expense"
          close={() => open(undefined)}
          submit={async (f) => {
            const date = String(f.get("date"));
            await save({
              type: "expense",
              edit: !!edit,
              item: {
                id: edit?.id || crypto.randomUUID(),
                date,
                name: String(f.get("name")).trim(),
                amount: paise(String(f.get("amount"))),
                category: String(f.get("category")),
              },
            });
            if (date < from) start(date);
            if (date > to) end(date);
            jump(0);
            filter("");
          }}
        >
          <label>
            Amount (₹)
            <input
              name="amount"
              type="number"
              required
              min=".01"
              step=".01"
              defaultValue={edit ? edit.amount / 100 : ""}
            />
          </label>
          <label>
            Category
            <select
              name="category"
              defaultValue={edit?.category || cat || "Food"}
            >
              {options}
            </select>
          </label>
          <label>
            Date
            <input
              name="date"
              type="date"
              required
              max={day()}
              defaultValue={edit?.date || day()}
            />
          </label>
          <label>
            Description
            <input name="name" maxLength={120} defaultValue={edit?.name} />
          </label>
        </Modal>
      )}
      {del && (
        <Modal
          title="Delete expense?"
          label="Confirm deletion"
          close={() => remove(undefined)}
          submit={() => save({ type: "delete", group: "expenses", id: del.id })}
        >
          {del.name || del.category} · {money(del.amount)}
        </Modal>
      )}
    </>
  );
}
