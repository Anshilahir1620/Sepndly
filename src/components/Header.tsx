"use client";
import { Layers, LayoutGrid, Receipt, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSpendly } from "@/providers/Spendly";
export default function Header() {
  const { data, sample, logout } = useSpendly(),
    path = usePathname();
  return (
    <header>
      <div className="wrap">
        <div className="logo">
          <Layers />
          Spendly
        </div>
        {data && (
          <>
            <nav>
              {[
                ["dashboard", "Overview"],
                ["expenses", "Expenses"],
                ["loans", "Friend loans"],
              ].map(([url, name], i) => {
                const Icon = [LayoutGrid, Receipt, Users][i];
                return (
                  <Link
                    key={url}
                    href={"/" + url}
                    className={path === "/" + url ? "active" : ""}
                  >
                    <Icon />
                    {name}
                  </Link>
                );
              })}
            </nav>
            <Link aria-label="My profile" href="/profile">
              <span
                className="circle"
                style={{
                  backgroundImage: data.profile.photo_url
                    ? 'url("' + data.profile.photo_url + '")'
                    : undefined,
                }}
              >
                {!data.profile.photo_url && data.profile.name[0]}
              </span>
              <span className="desktop">{data.profile.name.split(" ")[0]}</span>
            </Link>
          </>
        )}
      </div>
      {sample && (
        <div className="notice">
          Sample dashboard · Saved on this browser{" "}
          <button onClick={logout}>Exit demo</button>
        </div>
      )}
    </header>
  );
}
