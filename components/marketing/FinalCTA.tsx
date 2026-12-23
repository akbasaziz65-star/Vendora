import { ClosingArt } from "./ClosingArt";
import { ClosingMotion } from "./ClosingMotion";
import styles from "./Closing.module.css";
import { SignupEmailForm } from "./SignupEmailForm";
import { WaveText } from "./WaveText";

/** The stroke of a brush under the italics: one long pull, a short one back. */
function Brush() {
  return (
    <svg viewBox="0 0 240 16" preserveAspectRatio="none" aria-hidden="true"
      data-underline="" className={styles.brush}>
      <mask id="closing-brush-out" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="16">
        <path d="M-2 11C40 6.5 92 4.4 146 4.9C186 5.3 216 6.6 243 9" pathLength="1" />
      </mask>
      <mask id="closing-brush-back" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="16">
        <path d="M241 8.6C216 8.8 186 10.4 152 14" pathLength="1" />
      </mask>
      <path mask="url(#closing-brush-out)"
        d="M3 10.2C42 5.3 94 2.9 148 3.4C186 3.7 214 5.3 237.4 7.7C239 8 238.6 9.3 237 9.1C211 7 184 6.7 150 6.7C98 6.8 46 8.9 5 12.9C2.5 13.1 1.4 10.9 3 10.2Z" />
      <path mask="url(#closing-brush-back)"
        d="M237.4 7.8C212 8.1 184 9.5 158.5 12.6C157 13 157.5 14.1 159 13.8C184 11.3 212 9.9 237 9.2Z" />
    </svg>
  );
}

/**
 * Last section of the home page. The section above already brings the space
 * before it, so it adds none, and it ends one gutter before the panel does.
 */
export function FinalCTA() {
  return (
    <section
      aria-labelledby="signup-title"
      className="container-page pb-gutter"
    >
      <ClosingMotion className={`${styles.signup} rounded-xl bg-card px-5 py-section text-center md:px-7`}>
        <ClosingArt />
        <h2 id="signup-title" className="headline text-section">
          <WaveText text="Bir sonraki siparişin" className={styles.first} />{" "}
          <WaveText as="em" text="daha kolay olsun." className={styles.second}>
            <Brush />
          </WaveText>
        </h2>
        <p className="mt-6 text-md text-body">
          Vendora’yı keşfetmeye ücretsiz başla.
        </p>
        <SignupEmailForm className="mx-auto mt-7 max-w-[30rem]" />
      </ClosingMotion>
    </section>
  );
}
