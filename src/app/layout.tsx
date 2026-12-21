import "./globals.css";
import Spendly from "@/providers/Spendly";
import type { ReactNode } from "react";
export const metadata = {
  title: "Spendly | Personal finance",
  description: "Track expenses and personal loans in rupees.",
};
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Spendly>{children}</Spendly>
      </body>
    </html>
  );
}
