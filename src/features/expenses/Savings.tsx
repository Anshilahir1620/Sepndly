import { useEffect, useRef, useState } from "react";
import { Eye, PiggyBank } from "lucide-react";
import Modal from "@/components/Modal";
import { money, paise } from "@/lib/finance";
import { request } from "@/services/api";

type Balance = { amount: number | null; version: string | null; email: string };
const path = "/me/savings";

export default function Savings({ email }: { email: string }) {
  const [balance, setBalance] = useState<Balance | null>(null);
  const [status, setStatus] = useState("");
  const generation = useRef(0);

  useEffect(() => {
    function hide() {
      generation.current++;
      setBalance(null);
      setStatus("");
    }
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    return () => {
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("pagehide", hide);
    };
  }, []);

  async function show() {
    const id = ++generation.current;
    setStatus("Loading…");
    try {
      const result = await request<Balance>(path);
      if (generation.current !== id) return;
      if (result.email !== email) {
        setStatus("Account changed. Reload this page.");
        return;
      }
      setBalance(result);
      setStatus("");
    } catch (error) {
      if (generation.current === id)
        setStatus(
          error instanceof Error && error.message === "Sign in again."
            ? "Sign in again."
            : "Savings unavailable. Try again later.",
        );
    }
  }

  return (
    <article
      className="row between"
      style={{ flexWrap: "wrap", padding: "12px 18px", marginBottom: 20 }}
    >
      <b className="row">
        <PiggyBank /> Total savings
      </b>
      {status && <span role="status">{status}</span>}
      <button className="flat" onClick={show} disabled={status === "Loading…"}>
        <Eye /> View or edit
      </button>
      {balance && (
        <Modal
          title="Total savings"
          label="Save balance"
          close={() => setBalance(null)}
          submit={async (form) => {
            const value = String(form.get("amount")).trim();
            const amount = /^0{1,10}(\.0{1,2})?$/.test(value)
              ? 0
              : paise(value);
            const id = generation.current;
            await request(path, "PUT", { ...balance, amount });
            if (generation.current === id) setStatus("Balance saved");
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
