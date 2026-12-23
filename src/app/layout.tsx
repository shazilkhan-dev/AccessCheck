import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "AccessCheck", template: "%s | AccessCheck" },
  description: "Scan a web page for common accessibility problems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <header className="border-b border-slate-300 print:hidden">
          <nav
            aria-label="Main"
            className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 p-4"
          >
            <span className="text-lg font-bold">AccessCheck</span>
            <Link href="/" className="nav-link">
              Scan
            </Link>
            <Link href="/history" className="nav-link">
              History
            </Link>
            <Link href="/compare" className="nav-link">
              Compare
            </Link>
          </nav>
        </header>
        <main id="main" tabIndex={-1} className="mx-auto max-w-3xl p-4">
          {children}
        </main>
      </body>
    </html>
  );
}
