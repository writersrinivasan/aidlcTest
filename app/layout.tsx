import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "MuleShield: AI-DLC in action",
  description: "One banking problem, taken through the AI-Driven Development Life Cycle.",
  icons: { icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><circle cx='16' cy='16' r='15' fill='%232563EB'/><path d='M16 7l8 9-8 9-8-9z' fill='white'/></svg>" },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
