import { GuestProvider } from "@/features/guest/guest-context";
import { LearningShell } from "@/features/home/components/learning-shell";
export default function GuestLayout({ children }: { children: React.ReactNode }) { return <GuestProvider><LearningShell guest>{children}</LearningShell></GuestProvider>; }
