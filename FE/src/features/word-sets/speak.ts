// British voice, to match the British (RP) IPA shown with each word.
export function speak(word: string) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-GB'; utterance.rate = 0.9;
    utterance.voice = window.speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase() === 'en-gb') ?? null;
    window.speechSynthesis.speak(utterance);
  } catch { /* speech unavailable */ }
}
