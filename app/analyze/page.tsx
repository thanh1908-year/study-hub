import { redirect } from "next/navigation";

export const metadata = { title: "Giải đề từ file | StudyHub" };

export default function AnalyzePage() {
  redirect("/solve");
}
