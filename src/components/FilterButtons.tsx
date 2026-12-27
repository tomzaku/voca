/** The one-of-a-few filter over a practice list. Each choice is a raised button
 *  of its own: on a shared grey track the unpicked ones read as plain labels. */
export function FilterButtons<T extends string>({ label, options, value, onChange }: {
  /** What's being filtered, for a screen reader. */
  label: string;
  options: { id: T; label: React.ReactNode; title?: string }[];
  value: T;
  onChange: (id: T) => void;
}) {
  return (
    <div className="flex gap-1.5" role="group" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          title={o.title}
          className={`flex-auto min-h-10 px-2 rounded-xl border border-b-[3px] text-xs font-bold whitespace-nowrap transition-all cursor-pointer active:translate-y-px active:border-b ${
            value === o.id
              ? 'bg-accent-cyan border-accent-cyan text-bg-primary'
              : 'bg-bg-card border-border text-text-secondary hover:border-accent-cyan/50 hover:text-accent-cyan'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
