import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { learningSections } from "@/features/home/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";

export function generateStaticParams() { return [...learningSections.map(item => ({ section: item.slug })), { section: "history" }, { section: "profile" }]; }

export default async function LearningSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "history") return <section className="section-placeholder"><Construction /><p className="eyebrow">HISTORY</p><h1>Lịch sử học tập</h1><p>Lịch sử sẽ được ghi nhận khi tính năng theo dõi tiến độ được phát hành.</p></section>;
  if (section === "profile") return <section className="section-placeholder"><p className="eyebrow">PROFILE</p><h1>Hồ sơ của bạn</h1><p>Thông tin đăng nhập và tài khoản hiện được quản lý an toàn bởi Google và Spring.</p></section>;
  const item = learningSections.find(candidate => candidate.slug === section); if (!item) notFound();
  if (item.slug === "ipa") return <IpaLab />;
  return <section className="section-placeholder"><Construction /><p className="eyebrow">SẮP RA MẮT</p><h1>{item.label}</h1><p>{item.description}. Trang riêng đã sẵn sàng và sẽ được nối với nội dung thật trong feature tương ứng.</p></section>;
}
