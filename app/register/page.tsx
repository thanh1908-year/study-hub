import AuthForm from "@/components/AuthForm";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "Đăng ký tài khoản" };

export default async function RegisterPage() {
  if (await currentUser()) redirect("/");
  return <AuthForm mode="register" />;
}
