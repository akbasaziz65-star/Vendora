const limit = 2000;
/** From here on the seller sees how much room is left. */
const near = 0.8;

/** Several lines of text, with the look of Input. */
export function TextArea({ id, label, value, describedBy, onChange }: {
  id: string;
  label: string;
  value: string;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  const used = value.length / limit;
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-4">
        <label htmlFor={id} className="block text-ui font-medium">{label}</label>
        {used >= near && (
          <p className="flex animate-scale-in items-center gap-2 text-xs text-muted [--enter-delay:0ms]">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" strokeWidth="3" className="size-4 -rotate-90">
              <circle cx="10" cy="10" r="8" className="stroke-track" />
              <circle
                cx="10"
                cy="10"
                r="8"
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - (used - near) / (1 - near)}
                strokeLinecap="round"
                className={used > 0.95 ? "stroke-warning-ink" : "stroke-ink"}
                style={{ transition: "stroke-dashoffset 260ms var(--ease-vendora), stroke 260ms var(--ease-vendora)" }}
              />
            </svg>
            <span>{limit - value.length} <span className="sr-only">karakter kaldı</span></span>
          </p>
        )}
      </div>
      <textarea
        id={id}
        rows={5}
        maxLength={limit}
        value={value}
        aria-invalid={Boolean(describedBy)}
        aria-describedby={describedBy}
        onChange={({ target }) => onChange(target.value)}
        className="block w-full rounded-md border bg-card px-4 py-3 leading-relaxed hover:border-decor aria-invalid:border-danger-ink! pointer-fine:text-sm"
      />
    </div>
  );
}
