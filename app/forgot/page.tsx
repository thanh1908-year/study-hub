import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Quên mật khẩu" };

export default function ForgotPage() {
  return <AuthForm mode="forgot" />;
}
