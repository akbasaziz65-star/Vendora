/** Several lines of text, with the look of Input. */
export function TextArea({ id, label, value, describedBy, onChange }: {
  id: string;
  label: string;
  value: string;
  describedBy?: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-ui font-medium">{label}</label>
      <textarea
        id={id}
        rows={5}
        maxLength={2000}
        value={value}
        aria-invalid={Boolean(describedBy)}
        aria-describedby={describedBy}
        onChange={({ target }) => onChange(target.value)}
        className="block w-full rounded-md border bg-card px-4 py-3 leading-relaxed hover:border-decor aria-invalid:border-danger-ink! pointer-fine:text-sm"
      />
    </div>
  );
}
