import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { learningSections } from "@/features/home/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { getAdminProfile } from "@/features/auth/server";
import { ProfileForm } from "@/features/account/components/profile-form";
import { ProgressPanel } from "@/features/progress/components/progress-panel";
import { SavedVocabularyPanel } from "@/features/vocabulary/components/saved-vocabulary-panel";

export function generateStaticParams() { return [...learningSections.map(item => ({ section: item.slug })), { section: "history" }, { section: "profile" }]; }

export default async function LearningSectionPage({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  if (section === "history") return <ProgressPanel />;
  if (section === "profile") {
    const profile = await getAdminProfile();
    if (!profile) notFound();
    return <ProfileForm profile={profile} />;
  }
  if (section === "vocabulary") return <SavedVocabularyPanel />;
  const item = learningSections.find(candidate => candidate.slug === section); if (!item) notFound();
  if (item.slug === "ipa") return <IpaLab />;
  return <section className="section-placeholder"><Construction /><p className="eyebrow">SẮP RA MẮT</p><h1>{item.label}</h1><p>{item.description}. Trang riêng đã sẵn sàng và sẽ được nối với nội dung thật trong feature tương ứng.</p></section>;
}
