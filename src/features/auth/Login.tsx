"use client";
import { GoogleLogin, GoogleOAuthProvider } from "@react-oauth/google";
import { Wallet } from "lucide-react";
import { useState } from "react";
import { useSpendly } from "@/providers/Spendly";
import { clientId } from "@/services/api";
export default function Login() {
  const { login } = useSpendly(),
    [error, set] = useState(""),
    [busy, wait] = useState(false);
  async function open(token?: string) {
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
      <div className="showcase">
        <small>PERSONAL FINANCE</small>
        <h1>
          Know where your
          <br />
          money goes.
        </h1>
        <p>Track daily expenses and money lent to friends in one place.</p>
        <div className="mini">
          <div className="row between">
            <b>Monthly spending</b>
            <Wallet />
          </div>
          <h3>₹12,450</h3>
          <div className="columns">
            {[23, 39, 33, 51, 68, 42, 58, 86, 66, 98, 74, 89].map((n) => (
              <i key={n} style={{ height: n + "%" }} />
            ))}
          </div>
        </div>
      </div>
      <div className="access">
        <div className="circle">
          <Wallet />
        </div>
        <h1>Welcome to Spendly</h1>
        <p>Use your Google account to sign in or get started.</p>
        <div id="googleSlot">
          {clientId ? (
            <GoogleOAuthProvider clientId={clientId}>
              <GoogleLogin
                onSuccess={({ credential }) =>
                  credential
                    ? open(credential)
                    : set("Missing Google credential")
                }
                onError={() => set("Google sign-in failed.")}
              />
            </GoogleOAuthProvider>
          ) : (
            <button disabled>Sign in with Google</button>
          )}
        </div>
        <p role="status">
          {busy
            ? "Opening…"
            : error ||
              (!clientId ? "Google sign-in requires configuration." : "")}
        </p>
        {process.env.NEXT_PUBLIC_ALLOW_DEMO !== "false" && (
          <button disabled={busy} className="primary" onClick={() => open()}>
            Explore sample dashboard →
          </button>
        )}
      </div>
    </section>
  );
}
