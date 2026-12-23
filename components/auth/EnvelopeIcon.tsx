/** MailIcon in two parts, so the flap can open. `Auth.module.css` moves it. */
export function EnvelopeIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 5h18v14H3z" />
      <path data-flap="" d="m3 5.5 9 7 9-7" />
    </svg>
  );
}
