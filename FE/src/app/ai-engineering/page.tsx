import type { Metadata } from "next";
import { AiEngineeringGuide, type GuideSearch } from "@/features/ai-engineering/guide";
import { aiEngineeringPath } from "@/features/ai-engineering/routes";

export const metadata: Metadata = {
  title: { absolute: "Cẩm nang AI Engineering" },
  description: "Học AI Engineering qua 11 module: lý thuyết, sơ đồ, ví dụ thực tế, câu hỏi chuyên sâu và nguồn tham khảo.",
  alternates: { canonical: aiEngineeringPath },
};

export default async function AiEngineeringPage({ searchParams }: { searchParams: Promise<GuideSearch> }) {
  return <AiEngineeringGuide search={await searchParams} />;
}
