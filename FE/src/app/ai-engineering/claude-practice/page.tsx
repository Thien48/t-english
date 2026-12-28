import type { Metadata } from "next";
import { ClaudePractice, claudePracticePath } from "@/features/ai-engineering/production-labs";

export const metadata: Metadata = {
  title: { absolute: "Claude Certification · Thực chiến" },
  description: "Lộ trình luyện tập độc lập về Claude và AI Engineering, dùng bài lab thực tế từ nguồn kỹ thuật công khai.",
  alternates: { canonical: claudePracticePath },
};
export default async function ClaudePracticePage({ searchParams }: { searchParams: Promise<{ track?: string | string[] }> }) {
  const { track } = await searchParams;
  return <ClaudePractice track={typeof track === "string" ? track : undefined} />;
}
