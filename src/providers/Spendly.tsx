"use client";
import SpendlyLoader from "@/components/SpendlyLoader";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { request, load, write } from "@/services/api";
import type { Change, Ledger } from "@/types";
import Header from "@/components/Header";
type Context = {
  data: Ledger;
  save: (c: Change) => Promise<void>;
  login: (credential: string) => Promise<void>;
  logout: () => void;
};
const State = createContext<Context | null>(null);
export const useSpendly = () => useContext(State)!;
export default function Spendly({ children }: { children: ReactNode }) {
  const [data, set] = useState<Ledger | null>(null),
    [ready, done] = useState(false),
    [error, message] = useState("");
  const path = usePathname(),
    router = useRouter();
  useEffect(() => {
    let live = true;
    async function restore() {
      try {
        const result = await load();
        if (live) set(result);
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
  async function login(token: string) {
    message("");
    if (!token) throw new Error("Missing Google credential");
    await request("/auth/google", "POST", { credential: token });
    set(await load());
  }
  function clear() {
    set(null);
  }
  async function logout() {
    try {
      await request("/auth/logout", "POST");
      clear();
      message("");
    } catch (e) {
      if (String(e) === "Error: Sign in again.") clear();
      else message("Logout failed. Try again.");
    }
  }
  async function save(c: Change) {
    if (!data) return;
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
    return <SpendlyLoader dashboard={!!data} />;
  return (
    <State.Provider value={{ data: data!, login, logout, save }}>
      <div className={data ? "" : "signedOut"}>
        <Header />
        {error && <p className="red empty">{error}</p>}
        <main>{children}</main>
      </div>
    </State.Provider>
  );
}
