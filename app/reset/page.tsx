import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Đặt lại mật khẩu" };

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const params = await searchParams;
  return <AuthForm mode="reset" initialToken={params.token || ""} />;
}
