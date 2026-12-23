"use client";
import { Layers, LayoutGrid, Receipt, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSpendly } from "@/providers/Spendly";
export default function Header() {
  const { data } = useSpendly(),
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
                ["dashboard", "Dashboard"],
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
