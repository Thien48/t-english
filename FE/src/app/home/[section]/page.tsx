import { EnglishHome } from "@/features/home/components/english-home";
import { JapaneseCatalog } from "@/features/japanese/japanese-catalog";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { notFound } from "next/navigation";
import { Construction } from "lucide-react";
import { learningSections } from "@/features/home/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { getAdminProfile } from "@/features/auth/server";
import { ProfileForm } from "@/features/account/components/profile-form";
import { ProgressPanel } from "@/features/progress/components/progress-panel";
import { WordNotebook } from "@/features/vocabulary/components/word-notebook";

export function generateStaticParams() { return [...learningSections.map(item => ({ section: item.slug })), { section: "history" }, { section: "profile" }]; }

export default async function LearningSectionPage({ params, searchParams }: {
  params: Promise<{ section: string }>;
  searchParams: Promise<{ deletion?: string }>;
}) {
  const { section } = await params;
  if (section === "english") return <EnglishHome />;
  if (section === "japanese") return <JapaneseCatalog />;
  if (section === "speaking") { const profile = await getAdminProfile(); if (!profile) notFound(); return <SpeakingLab key={profile.id} />; }
  if (section === "teleprompter") return <Teleprompter />;
  if (section === "listening") return <ListeningPractice />;
  if (section === "reading") { const profile = await getAdminProfile(); if (!profile) notFound(); return <ReadingPractice key={profile.id} />; }
  if (section === "history") return <ProgressPanel />;
  if (section === "profile") {
    const profile = await getAdminProfile();
    if (!profile) notFound();
    const search = await searchParams;
    return <ProfileForm profile={profile} deletionReauthComplete={search.deletion === "confirm"} />;
  }
  if (section === "vocabulary") { const profile = await getAdminProfile(); if (!profile) notFound(); return <WordNotebook key={profile.id} />; }
  const item = learningSections.find(candidate => candidate.slug === section); if (!item) notFound();
  if (item.slug === "ipa") {
    const profile = await getAdminProfile();
    if (!profile) notFound();
    return <IpaLab key={profile.id} />;
  }
  return <section className="section-placeholder"><Construction /><p className="eyebrow">SẮP RA MẮT</p><h1>{item.label}</h1><p>{item.description}. Trang riêng đã sẵn sàng và sẽ được nối với nội dung thật trong feature tương ứng.</p></section>;
}
