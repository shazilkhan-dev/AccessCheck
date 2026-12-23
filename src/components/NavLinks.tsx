"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Scan" },
  { href: "/history", label: "History" },
  { href: "/compare", label: "Compare" },
];

export default function NavLinks() {
  const path = usePathname();

  return (
    <ul className="flex gap-3 sm:gap-6">
      {LINKS.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            // Screen readers announce this as the current page.
            aria-current={path === link.href ? "page" : undefined}
            className="nav-link"
          >
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
