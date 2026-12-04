import { Emphasis } from '@/components/emphasis';

/** A pattern such as "V た ことが ありません": the Japanese part is coloured and bold, symbols such as V, N and A stay plain. */
export function PatternText({ text }: { text: string }) {
  return <Emphasis text={text} formula={false} />;
}

/** Text with **key phrases**, shown bold and coloured so the point of the explanation stands out. */
export function Marked({ text }: { text: string }) {
  return <Emphasis text={text} />;
}
