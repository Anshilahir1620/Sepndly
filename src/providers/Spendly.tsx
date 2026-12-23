"use client";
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
