import { useEffect, useRef, useState } from "react";
import { Eye, EyeOff, Pencil, PiggyBank } from "lucide-react";
import Modal from "@/components/Modal";
import { money, paise } from "@/lib/finance";
import { request } from "@/services/api";

type Balance = { amount: number | null; version: string | null; email: string };
const path = "/me/savings";

export default function Savings({ email }: { email: string }) {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [editing, setEditing] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const generation = useRef(0);

  useEffect(() => {
    let active = true;
    async function refresh() {
      const id = ++generation.current;
      setBalance(null);
      setEditing(false);
      setError("");
      if (document.hidden) return;
      try {
        if (sessionStorage.getItem("spendly.hideSavings") === "yes") {
          setHidden(true);
          return;
        }
      } catch {
        /* Storage may be disabled. */
      }
      try {
        const result = await request<Balance>(path);
        if (!active || generation.current !== id) return;
        if (result.email !== email) {
          setError("Account changed. Reload this page.");
          return;
        }
        setBalance(result);
      } catch (err) {
        if (active && generation.current === id)
          setError(
            err instanceof Error && err.message === "Sign in again."
              ? err.message
              : "Savings unavailable.",
          );
      }
    }
    const onVisibility = () => {
      void refresh();
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      active = false;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [email, retry]);

  function toggle() {
    try {
      sessionStorage.setItem("spendly.hideSavings", hidden ? "no" : "yes");
    } catch {
      /* Keep the choice in memory only. */
    }
    setHidden(!hidden);
    setBalance(null);
    if (hidden) setRetry((n) => n + 1);
  }

  return (
    <article
      className="row between"
      style={{ flexWrap: "wrap", padding: "12px 18px", marginBottom: 20 }}
    >
      <div className="row" style={{ flexWrap: "wrap" }}>
        <b className="row">
          <PiggyBank /> Total savings
        </b>
        <strong role="status" style={{ color: "var(--green)", fontSize: 18 }}>
          {hidden
            ? "••••••"
            : error ||
              (!balance
                ? "Loading…"
                : balance.amount === null
                  ? "Not set"
                  : money(balance.amount))}
        </strong>
      </div>
      <div className="row" style={{ marginLeft: "auto" }}>
        {error ? (
          <button className="flat" onClick={() => setRetry((n) => n + 1)}>
            Retry
          </button>
        ) : (
          (balance || hidden) && (
            <button
              className="flat"
              aria-label={hidden ? "Show savings" : "Hide savings"}
              onClick={toggle}
            >
              {hidden ? <Eye /> : <EyeOff />}
            </button>
          )
        )}
        {balance && (
          <button className="flat" onClick={() => setEditing(true)}>
            <Pencil /> {balance.amount === null ? "Set balance" : "Edit"}
          </button>
        )}
      </div>
      {editing && balance && (
        <Modal
          title="Total savings"
          label="Save balance"
          close={() => setEditing(false)}
          submit={async (form) => {
            const value = String(form.get("amount")).trim();
            const amount = /^0{1,10}(\.0{1,2})?$/.test(value)
              ? 0
              : paise(value);
            const id = generation.current;
            const saved = await request<Balance>(path, "PUT", {
              ...balance,
              amount,
            });
            if (generation.current === id) setBalance(saved);
          }}
        >
          <p>
            {balance.amount === null
              ? "No balance set yet."
              : "Current balance: " + money(balance.amount)}
          </p>
          <label>
            New total (₹)
            <input
              required
              name="amount"
              inputMode="decimal"
              autoComplete="off"
              maxLength={13}
              placeholder="0.00"
              pattern="[0-9]{1,10}([.][0-9]{1,2})?"
            />
          </label>
          <p>This replaces your total. Expenses and loans won’t change it.</p>
        </Modal>
      )}
    </article>
  );
}
