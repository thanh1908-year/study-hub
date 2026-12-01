"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/library", label: "Thư viện" },
  { href: "/problems", label: "Ngân hàng đề" },
  { href: "/solve", label: "Giải đề" },
];

export default function NavLinks({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  return (
    <nav className="nav">
      {LINKS.map((link) => (
        <Link
          key={link.href}
          href={link.href}
          className={pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href)) ? "active" : ""}
        >
          {link.label}
        </Link>
      ))}
      {isAdmin && <Link href="/admin" className={pathname.startsWith("/admin") ? "active" : ""}>Quản trị</Link>}
    </nav>
  );
}
