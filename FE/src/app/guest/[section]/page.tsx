import { notFound } from "next/navigation";
import { IpaLab } from "@/features/ipa/components/ipa-lab";
import { ReadingPractice } from "@/features/reading/components/reading-practice";
import { ListeningPractice } from "@/features/listening/components/listening-practice";
import { SpeakingLab } from "@/features/speaking/speaking-lab";
import { Teleprompter } from "@/features/teleprompter/components/teleprompter";
import { GuestPersonalGate } from "@/features/guest/guest-pages";
export default async function GuestSection({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  switch (section) {
    case "ipa": return <IpaLab />;
    case "reading": return <ReadingPractice />;
    case "listening": return <ListeningPractice />;
    case "speaking": return <SpeakingLab />;
    case "teleprompter": return <Teleprompter />;
    case "vocabulary": return <GuestPersonalGate />;
    default: notFound();
  }
}
