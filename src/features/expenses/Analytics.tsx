import { useState } from "react";
import { money, categories } from "@/lib/finance";
import type { Expense } from "@/types";
export const groups = (items: Expense[]) =>
  categories
    .map((name, i) => ({
      name,
      color: [
        "#008771",
        "#8270df",
        "#f4a345",
        "#4a95e8",
        "#e67d94",
        "#52bcb9",
        "#99a7b3",
      ][i],
      amount: items.reduce(
        (a, x) => a + (x.category === name ? x.amount : 0),
        0,
      ),
    }))
    .filter((g) => g.amount)
    .sort((a, b) => b.amount - a.amount);
export default function Analytics({
  items,
  from,
  to,
}: {
  items: Expense[];
  from: string;
  to: string;
}) {
  const [mode, set] = useState(0),
    rows = groups(items),
    total = rows.reduce((a, x) => a + x.amount, 0);
  const gradient = rows
    .map((x, i) => {
      const prev = rows.slice(0, i).reduce((a, y) => a + y.amount, 0);
      return (
        x.color +
        " " +
        (100 * prev) / total +
        "% " +
        (100 * (prev + x.amount)) / total +
        "%"
      );
    })
    .join(",");
  const days = 1 + (Date.parse(to) - Date.parse(from)) / 86400000,
    step = Math.max(1, Math.ceil(days / 15));
  const values = Array.from({ length: Math.ceil(days / step) }, (_, i) =>
    items.reduce(
      (a, x) =>
        a +
        (Math.floor(
          (Date.parse(x.date) - Date.parse(from)) / 86400000 / step,
        ) === i
          ? x.amount
          : 0),
      0,
    ),
  );
  const points = values.map((x, i) => [
    20 + (i * 660) / Math.max(1, values.length - 1),
    170 - (145 * x) / Math.max(...values, 1),
  ]);
  return (
    <section>
      <article className="analysis">
        <div className="row between controls">
          <h2>{mode === 1 ? "Spending trend" : "Spending by category"}</h2>
          <div className="row switch">
            {["Category totals", "Trend view", "Pie chart"].map((label, i) => (
              <button
                key={label}
                aria-pressed={mode === i}
                onClick={() => set(i)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {!total ? (
          <p className="empty">No expenses in this period</p>
        ) : mode === 0 ? (
          rows.map((g) => (
            <div key={g.name} className="categoryLine">
              <span>{g.name}</span>
              <div className="track">
                <div style={{ width: (100 * g.amount) / total + "%" }} />
              </div>
              <strong>{money(g.amount)}</strong>
            </div>
          ))
        ) : mode === 2 ? (
          <div className="row split">
            <div
              className="ring"
              style={{ background: "conic-gradient(" + gradient + ")" }}
            />
            <div className="legend">
              {rows.map((g) => (
                <div className="row" key={g.name}>
                  <i className="dot" style={{ background: g.color }} />
                  {g.name}
                  <b>{((100 * g.amount) / total).toFixed(1)}%</b>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            <p>
              {step}-day totals · Peak {money(Math.max(...values))}
            </p>
            <div className="scroll">
              <svg viewBox="0 0 700 200" className="plot">
                <polyline
                  fill="none"
                  stroke="#007862"
                  strokeWidth="3"
                  points={points.map((p) => p.join(",")).join(" ")}
                />
                {points.map(([x, y], i) => (
                  <g key={i}>
                    <circle cx={x} cy={y} r="5" fill="#007862">
                      <title>{money(values[i])}</title>
                    </circle>
                    {i % 2 === 0 && (
                      <text x={x} y="194" textAnchor="middle" fontSize="11">
                        {new Date(Date.parse(from) + i * step * 86400000)
                          .toISOString()
                          .slice(5, 10)}
                      </text>
                    )}
                  </g>
                ))}
              </svg>
            </div>
          </>
        )}
      </article>
    </section>
  );
}
