"use client";
import SpendlyLoader from "@/components/SpendlyLoader";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { Wallet, Receipt, Users, ChartNoAxesCombined } from "lucide-react";
import { useState } from "react";
import { useSpendly } from "@/providers/Spendly";
import { clientId } from "@/services/api";
export default function Login() {
  const { login } = useSpendly(),
    [error, set] = useState(""),
    [busy, wait] = useState(false);
  async function open(token: string) {
    if (busy) return;
    set("");
    wait(true);
    try {
      await login(token);
    } catch {
      set("Unable to sign in. Check the FastAPI connection and try again.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="login">
      {busy && <SpendlyLoader dashboard />}
      <div className="showcase">
        <small>PERSONAL FINANCE</small>
        <h1>
          Know where your
          <br />
          money goes.
        </h1>
        <p>Track daily expenses and money lent to friends in one place.</p>
        <div className="mini" style={{ display: "grid", gap: 18 }}>
          <b className="row">
            <Receipt /> Track expenses by category
          </b>
          <b className="row">
            <Users /> Follow loans and repayments
          </b>
          <b className="row">
            <ChartNoAxesCombined /> See spending trends
          </b>
        </div>
      </div>
      <div className="access">
        <div className="circle">
          <Wallet />
        </div>
        <h1>Welcome to Spendly</h1>
        <p>Sign in with Google to continue to your dashboard.</p>
        <div id="googleSlot" inert={busy} aria-busy={busy}>
          {clientId ? (
            <GoogleOAuthProvider clientId={clientId}>
              <GoogleLogin
                text="continue_with"
                onSuccess={({ credential }) =>
                  credential
                    ? open(credential)
                    : set("Missing Google credential")
                }
                onError={() => set("Google sign-in failed.")}
              />
            </GoogleOAuthProvider>
          ) : (
            <button disabled>Continue with Google</button>
          )}
        </div>
        <p role="status">
          {busy
            ? "Opening your dashboard…"
            : error ||
              (!clientId ? "Google sign-in requires configuration." : "")}
        </p>
      </div>
    </section>
  );
}
