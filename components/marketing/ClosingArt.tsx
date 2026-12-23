import styles from "./Closing.module.css";
import { SymbolShapes, starPath } from "./artParts";
import { body, envelopeTransform, flapShape, restingEnvelope } from "./envelopeShape";
import { parcelFaces, parcelShadow, parcelTransform, restingPose } from "./parcelShape";

const closed = flapShape(0, 0);
const { halfWidth, top, bottom } = body;

/**
 * From back to front: inside of the envelope, open flap, letter, pocket, closed
 * flap with the seal. envelopeMotion.ts turns one flap around its hinge and
 * moves it from the front of the stack to the back when it stands upright.
 */
function Envelope() {
  return (
    <svg data-envelope="" viewBox="0 0 220 240" aria-hidden="true" className={styles.envelope}
      fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <g fill="var(--color-ink)" stroke="none">
        <ellipse data-shadow="near" cx="110" cy="202" rx="54" ry="4.5" opacity=".14" />
        <ellipse data-shadow="far" cx="110" cy="204" rx="66" ry="8" opacity="0" />
      </g>
      <g data-body="" transform={envelopeTransform(restingEnvelope)}>
        <clipPath id="closing-letter">
          {/* Everything above the lower edge: the letter never leaves below. */}
          <path d={`M-90-150H90V${bottom - 6}H-90Z`} />
        </clipPath>
        <rect x={-halfWidth} y={top} width={halfWidth * 2} height={bottom - top} rx="8" fill="var(--color-info)" />
        <path d="M-52-30H52M-46-20H46M-38-10H38" stroke="var(--color-accent)" strokeWidth="1.6" strokeDasharray="1 7" />
        <path data-flap="inside" d={closed.d} fill="var(--color-accent-soft)" visibility="hidden" />

        <g clipPath="url(#closing-letter)">
          <g data-letter-sheet="" transform="translate(0 0)">
            <rect x="-55" y="-38" width="110" height="90" rx="6" fill="var(--color-card)" />
            <g transform="translate(-45 -29) scale(.5)">
              <SymbolShapes body="ink" />
            </g>
            <g strokeWidth="3.4">
              <path data-line="" pathLength="1" d="M-26-24H8" stroke="var(--color-line)" />
              <path data-line="" pathLength="1" d="M-44 9H26" stroke="var(--color-line)" />
              <path data-line="" pathLength="1" d="M-44 21H6" stroke="var(--color-line)" />
              {/* This one is written while the reader types. It shows that
                  something is happening, never what. */}
              <path d="M-44-5H44" stroke="var(--color-fill)" />
              <path data-written="" pathLength="1" d="M-44-5H44" stroke="var(--color-accent)" />
            </g>
            <g data-pen="" transform="translate(-44 -5)" opacity="0" strokeWidth="1.8">
              <path d="M0 0 3-9 17-23 23-17 9-3Z" fill="var(--color-warning)" />
              <path d="M0 0 3-9 9-3Z" fill="var(--color-ink)" />
            </g>
          </g>
        </g>

        {/* Two sides and the lower part of the pocket. */}
        <path d={`M${-halfWidth} ${top + 7}q0-6 5-3L-4-4Q0-1-4 3L-60 ${bottom - 3}q-6 0-6-6Z`} fill="var(--color-accent)" />
        <path d={`M${halfWidth} ${top + 7}q0-6-5-3L4-4Q0-1 4 3L60 ${bottom - 3}q6 0 6-6Z`} fill="var(--color-accent)" />
        <path d={`M-62 ${bottom - 2}L-7-7Q0-12 7-7L62 ${bottom - 2}Q60 ${bottom} 57 ${bottom}H-57Q-60 ${bottom}-62 ${bottom - 2}Z`} fill="var(--color-info)" />

        <g data-front="">
          <path data-flap="outside" d={closed.d} fill="var(--color-accent)" />
          <path data-flap="shade" d={closed.d} fill="var(--color-ink)" stroke="none" opacity="0" />
          <g data-seal="" transform={closed.seal}>
            <circle r="13" fill="var(--color-ink)" stroke="none" />
            <g transform="translate(-7.2 -6.2) scale(.6)"><SymbolShapes body="white" /></g>
          </g>
        </g>
      </g>
      <g transform="translate(188 52)"><path data-star="" d={starPath} fill="currentColor" stroke="none" /></g>
      <g transform="translate(30 78) scale(.55)"><path data-star="" d={starPath} fill="var(--color-accent)" stroke="none" /></g>
    </svg>
  );
}

const faces = parcelFaces(restingPose);
const barcode = [0, 3, 5, 9, 11, 15, 18, 20, 24];

/** What is printed on or stuck to each side, in the coordinates of that side. */
function Parcel() {
  return (
    <svg data-parcel="" viewBox="0 0 220 240" aria-hidden="true" className={styles.parcel}
      fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round">
      <g fill="var(--color-ink)" stroke="none">
        {parcelShadow({ x: 0, y: 0 }).map(({ transform, opacity }, i) => (
          <ellipse key={i} data-shadow="" rx="62" ry="29" transform={transform} opacity={opacity} />
        ))}
      </g>
      {/* Dust that jumps away where the box lands. */}
      <g data-dust="" opacity="0" stroke="var(--color-decor)" strokeWidth="2">
        <path d="M44 176 34 181M50 188 43 196M176 176 186 181M170 188 177 196" />
      </g>

      <g data-box="" transform={parcelTransform({ x: 0, y: 0, roll: 0, squash: 0 })}>
        <path data-outline="side" d={faces.side.d} fill="var(--color-info)" />
        <g data-face="side" transform={faces.side.matrix} strokeWidth="1.8">
          <path d="M0 9H74" stroke="var(--color-info-ink)" strokeWidth="1" opacity=".35" />
          <path d="M20 46V32M15 37 20 31 25 37M34 46V32M29 37 34 31 39 37M14 51H40" stroke="var(--color-info-ink)" />
        </g>

        <path data-outline="front" d={faces.front.d} fill="var(--color-accent)" />
        <g data-face="front" transform={faces.front.matrix}>
          <path d="M37 0H55V17L51 14 46 18 41 14 37 17Z" fill="var(--color-dark)" stroke="none" />
          <g strokeWidth="1.4">
            <rect x="9" y="27" width="50" height="28" rx="3" fill="var(--color-card)" />
            <g transform="translate(13 31.5) scale(.4)"><SymbolShapes body="ink" /></g>
            <path d="M27 33H53M27 38H45" stroke="var(--color-decor)" strokeWidth="2" />
            <path d={barcode.map((x) => `M${14 + x} 44V51`).join("")} strokeWidth="1.3" strokeLinecap="butt" />
          </g>
        </g>

        <path data-outline="top" d={faces.top.d} fill="var(--color-card)" />
        <g data-face="top" transform={faces.top.matrix}>
          <path d="M6 0V74M86 0V74" stroke="var(--color-line)" strokeWidth="1.4" />
          <path d="M37 0H55V74H37Z" fill="var(--color-dark)" stroke="none" />
          <clipPath id="closing-tape"><path d="M37 0H55V74H37Z" /></clipPath>
          <g clipPath="url(#closing-tape)">
            <path data-gleam="" d="M37 0 55-9V5L37 14Z" transform="translate(0 -16)" fill="var(--color-card)" stroke="none" opacity=".5" />
          </g>
        </g>
      </g>
      <g transform="translate(40 50)"><path data-star="" d={starPath} fill="var(--color-accent)" stroke="none" /></g>
      <g transform="translate(186 74) scale(.5)"><path data-star="" d={starPath} fill="currentColor" stroke="none" /></g>
    </svg>
  );
}

/** Pure decoration around the form. The outline is drawn by panelStroke.ts. */
export function ClosingArt() {
  return (
    <>
      <div className={styles.art} aria-hidden="true"><Envelope /><Parcel /></div>
      <svg data-stroke="" className={styles.stroke} aria-hidden="true">
        <path data-glow="" /><path data-glow="" />
        <path data-line="" />
        <path data-tip="" /><path data-tip="" />
      </svg>
    </>
  );
}
