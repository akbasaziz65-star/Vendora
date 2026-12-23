/** Outline of the whole shoe, also used for the light of the scan. */
export const sneakerOutline =
  "M70 92C66 76 70 60 73 46C74 38 82 36 87 42C96 38 114 36 130 40C133 34 134 24 140 20C148 17 156 21 157 31C170 45 187 58 208 66C232 72 258 76 264 90C268 91 269 94 268 97C268 109 254 115 236 115H80C68 115 64 107 65 99C65 95 66 92 70 92Z";

const upper =
  "M70 92C66 76 70 60 73 46C74 38 82 36 87 42C94 52 112 56 124 46C130 41 134 33 140 27C143 24 150 25 154 29C168 44 186 58 208 66C232 72 258 76 264 90C230 95 120 94 70 92Z";
const laces = "M160 36 148 53M172 46 161 63M185 55 176 71M197 62 191 77";

/** An own design: white upper, pale blue panels, thick two layer sole. */
export function SneakerArt() {
  return (
    <g strokeLinecap="round" strokeLinejoin="round" stroke="var(--color-ink)" strokeWidth="1.7">
      {/* Tongue and lining lie behind the upper. */}
      <path d="M122 48C129 38 132 23 140 20C148 17 156 21 157 31L150 42Z" fill="var(--color-accent)" />
      <path d="M87 42C96 38 114 36 130 40C126 47 117 53 107 53C98 53 91 48 87 42Z" fill="var(--color-info)" />
      <path d={upper} fill="var(--color-card)" />
      {/* Heel, eyestay and toe cap are separate layers of material. */}
      <path d="M70 92C66 76 70 60 73 46C78 56 88 61 96 66C102 74 104 84 104 93C92 93 80 92 70 92Z" fill="var(--color-accent)" />
      <path d="M73 46C74 38 82 36 87 42C89 46 89 50 87 54C81 53 76 50 73 46Z" fill="var(--color-info-ink)" />
      <path d="M130 42C148 62 172 77 201 82L208 66C186 58 168 44 154 29C150 25 143 24 140 27C136 32 134 38 130 42Z" fill="var(--color-accent-soft)" />
      <path d="M224 70.5C217 77 215 86 217 93C238 93 254 92 264 90C260 78 242 73 224 70.5Z" fill="var(--color-accent-soft)" />
      <path d="M121 65h9l8 14 8-14h9l-13 25h-8z" fill="var(--color-accent)" stroke="none" />
      <g strokeWidth="1" strokeDasharray="2.2 2.6" opacity=".55" fill="none">
        <path d="M100 68C106 76 108 85 108 92" />
        <path d="M133 47C150 65 173 80 198 85" />
        <path d="M220 72C213 79 211 86 213 92" />
      </g>
      <path d="M233 80h.1M240 81.5h.1M247 83.5h.1M236 86h.1M243 87h.1" strokeWidth="2.2" />
      <path d={laces} strokeWidth="6" />
      <path d={laces} stroke="var(--color-card)" strokeWidth="3.2" />
      {/* White midsole on a pale blue outsole. */}
      <path d="M67 104C68 112 73 115 80 115H236C252 115 265 111 267 102Z" fill="var(--color-accent)" />
      <path d="M67 91C64 98 65 107 73 108H238C256 108 269 104 268 96C268 92 266 90 262 90C230 94 200 94 170 93C130 92 100 92 67 91Z" fill="var(--color-card)" />
      <path d="M76 101C120 103 200 103 250 100" strokeWidth="1" opacity=".45" fill="none" />
      <path d="M92 111.5v3M110 111.5v3M128 111.5v3M200 111.5v3M218 111.5v3M236 111v3" strokeWidth="1.3" fill="none" />
    </g>
  );
}
