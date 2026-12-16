import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "TokenWise - Stop Overpaying for AI", description: "Understand and optimize your LLM spend with TokenWise." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
