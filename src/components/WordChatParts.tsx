// What the two halves of "Learn with AI" share: the conversation to say
// (WordDialogue) and the chat to write in (WordTest).

/** Text with the word itself standing out wherever it turns up. */
export function Highlight({ text, word }: { text: string; word: string }) {
  const safe = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return text.split(new RegExp(`(${safe})`, 'gi')).map((part, i) =>
    i % 2 ? <strong key={i} className="text-accent-purple">{part}</strong> : part);
}

export function TypingIndicator() {
  return (
    <div className="flex gap-1 px-3 py-2">
      {[0, 1, 2].map((i) => (
        <span key={i} className="w-1.5 h-1.5 rounded-full bg-accent-purple/40 animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
      ))}
    </div>
  );
}
