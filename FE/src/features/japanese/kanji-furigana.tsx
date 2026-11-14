export function KanjiFurigana({ text }: { text: string }) {
  return text.split(/(\{[^{}]+\})/g).map((part, index) => {
    const match = /^\{([^|]+)\|([^}]+)\}$/.exec(part);
    return match ? <ruby key={index}>{match[1]}<rp>(</rp><rt>{match[2]}</rt><rp>)</rp></ruby> : part;
  });
}
