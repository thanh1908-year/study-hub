import Link from "next/link";
import { currentUser } from "@/lib/auth";
import BrandMark from "./BrandMark";
import CursorPicker from "./CursorPicker";
import LogoutButton from "./LogoutButton";
import NavLinks from "./NavLinks";
import ThemeToggle from "./ThemeToggle";

export default async function SiteHeader() {
  const user = await currentUser();
  return (
    <header className="site-header">
      <div className="container">
        <Link href="/" className="brand">
          <BrandMark />
          <span>
            StudyHub
            <small>Toán · Lý · Tin học 12</small>
          </span>
        </Link>
        <NavLinks isAdmin={user?.role === "admin"} />
        <div className="nav header-actions">
          <CursorPicker />
          <ThemeToggle />
          {user ? (
            <>
              <Link href="/account" className="nav-user">{user.name}</Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login">Đăng nhập</Link>
              <Link href="/register" className="btn btn-primary btn-sm">Đăng ký</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
