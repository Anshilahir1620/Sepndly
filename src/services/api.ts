import type { Change, Ledger, Profile, Loan, Expense } from "@/types";
import { day } from "@/lib/finance";
export const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";
const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000/api/v1";
export async function request<T = void>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const res = await fetch(base + path, {
    method,
    credentials: "include",
    cache: "no-store",
    headers: {
      "X-Spendly": "web",
      ...(body && !(body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
    },
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw Error("Sign in again.");
  if (!res.ok) {
    const detail = (await res.json().catch(() => ({}))).detail;
    throw Error(
      typeof detail === "string"
        ? detail
        : "Request failed (" + res.status + ")",
    );
  }
  return res.status === 204 ? (undefined as T) : res.json();
}
async function all<T extends { id: string }>(url: string) {
  const rows: T[] = [];
  for (let page = 1; ; page++) {
    const data = await request<{ items: T[]; total_count: number }>(
      url + (url.includes("?") ? "&" : "?") + "size=100&page=" + page,
    );
    rows.push(...data.items.map((x) => ({ ...x, id: String(x.id) })));
    if (rows.length >= data.total_count || !data.items.length) return rows;
  }
}
export async function load(): Promise<Ledger> {
  const profile = await request<Profile>("/me");
  const [expenses, loans] = await Promise.all([
    all<Expense>("/expenses?from=1900-01-01&to=" + day()),
    all<Loan>("/loans"),
  ]);
  return { profile, expenses, loans };
}
export async function write(c: Change) {
  switch (c.type) {
    case "expense": {
      const { id, ...body } = c.item;
      return request(
        "/expenses" + (c.edit ? "/" + id : ""),
        c.edit ? "PATCH" : "POST",
        body,
      );
    }
    case "loan": {
      const { lender, borrower, start, due, amount, bps } = c.item;
      return request("/loans", "POST", {
        lender,
        borrower,
        start,
        due,
        amount,
        bps,
      });
    }
    case "payment":
      return request("/loans/" + c.id + "/repayments", "POST", {
        amount: c.amount,
        paid_on: day(),
        request_id: c.request_id,
      });
    case "delete":
      return request("/" + c.group + "/" + c.id, "DELETE");
    case "profile": {
      const { name, phone, city, photo_url } = c.profile;
      await request("/me", "PATCH", { name, phone, city });
      if ((photo_url || "") === (c.previous || "")) return;
      if (!photo_url) return request("/me/photo", "DELETE");
      const form = new FormData();
      form.append(
        "photo",
        await (await fetch(photo_url)).blob(),
        "avatar.webp",
      );
      return request("/me/photo", "PUT", form);
    }
  }
}
