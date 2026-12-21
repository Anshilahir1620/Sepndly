"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { demo, update } from "@/services/demo";
import { request, load, write, clientId } from "@/services/api";
import type { Change, Ledger } from "@/types";
import Header from "@/components/Header";
type Context = {
  data: Ledger;
  save: (c: Change) => Promise<void>;
  login: (credential?: string) => Promise<void>;
  logout: () => void;
  sample: boolean;
};
const State = createContext<Context | null>(null);
export const useSpendly = () => useContext(State)!;
const key = "spendly.next.demo";
export default function Spendly({ children }: { children: ReactNode }) {
  const [data, set] = useState<Ledger | null>(null),
    [sample, mark] = useState(false),
    [ready, done] = useState(false),
    [error, message] = useState("");
  const path = usePathname(),
    router = useRouter();
  useEffect(() => {
    let live = true;
    async function restore() {
      try {
        if (sessionStorage.getItem(key)) {
          const saved = JSON.parse(localStorage.getItem(key) || "null");
          if (live) {
            set(saved || demo());
            mark(true);
          }
        } else if (clientId) {
          const result = await load();
          if (live) set(result);
        }
      } catch (e) {
        if (live && String(e) !== "Error: Sign in again.")
          message("Unable to restore your account. Check your API connection.");
      } finally {
        if (live) done(true);
      }
    }
    restore();
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!ready) return;
    if (!data && path !== "/") router.replace("/");
    if (data && path === "/") router.replace("/dashboard");
  }, [data, path, ready, router]);
  async function login(token?: string) {
    message("");
    if (token) {
      await request("/auth/google", "POST", { credential: token });
      set(await load());
      mark(false);
    } else if (process.env.NEXT_PUBLIC_ALLOW_DEMO !== "false") {
      const value = JSON.parse(localStorage.getItem(key) || "null") || demo();
      sessionStorage.setItem(key, "1");
      mark(true);
      set(value);
    }
  }
  function clear() {
    sessionStorage.removeItem(key);
    set(null);
    mark(false);
  }
  async function logout() {
    try {
      if (!sample) await request("/auth/logout", "POST");
      clear();
      message("");
    } catch (e) {
      if (String(e) === "Error: Sign in again.") clear();
      else message("Logout failed. Try again.");
    }
  }
  async function save(c: Change) {
    if (!data) return;
    if (sample) {
      const next = update(data, c);
      localStorage.setItem(key, JSON.stringify(next));
      set(next);
      return;
    }
    try {
      await write(c);
    } catch (e) {
      if (String(e) === "Error: Sign in again.") clear();
      throw e;
    }
    try {
      set(await load());
      message("");
    } catch {
      message("Saved. Reload to refresh your records.");
    }
  }
  if (!ready || (!data && path !== "/") || (data && path === "/"))
    return <p className="empty">Opening Spendly…</p>;
  return (
    <State.Provider value={{ data: data!, sample, login, logout, save }}>
      <div className={data ? "" : "signedOut"}>
        <Header />
        {error && <p className="red empty">{error}</p>}
        <main>{children}</main>
      </div>
    </State.Provider>
  );
}
