import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AccessCheck",
  description: "Scan a web page for common accessibility problems.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
