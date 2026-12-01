import AuthForm from "@/components/AuthForm";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";

export const metadata = { title: "Đăng nhập" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ changed?: string }> }) {
  if (await currentUser()) redirect("/");
  const params = await searchParams;
  const notice = params.changed === "1" ? "Đổi mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới." : "";
  return <AuthForm mode="login" notice={notice} />;
}
