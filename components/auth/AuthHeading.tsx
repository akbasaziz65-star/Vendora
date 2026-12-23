"use client";

import styles from "./Auth.module.css";
import { authPageNames, authPages, sharedWords } from "./authPages";
import { useAuthPage } from "./useAuthPage";

/**
 * The only h1 of the account pages. It holds the lines of both pages in one
 * cell and shows the one that applies; the other is hidden from everybody. So
 * the switch below keeps its place, whatever the lines need on a phone, and
 * titleMotion.ts can turn one into the other.
 */
export function AuthHeading() {
  const page = useAuthPage();

  return (
    <div data-title="" className="stagger">
      {/* It may use most of the gutter, so it wraps later on phones. */}
      <h1 className="headline relative -mr-4 grid animate-fade-up text-auth lg:whitespace-nowrap">
        {authPageNames.map((name) => (
          <span key={name} aria-hidden={name !== page} className={styles.line}>
            <span className={styles.slot}>
              <span data-word="">{authPages[name].word}</span>
            </span>{" "}
            <em className="inline-block">{sharedWords}</em>
          </span>
        ))}
      </h1>
      <div className="mt-3 grid animate-fade-up text-sm text-body">
        {authPageNames.map((name) => (
          <p key={name} data-lead="" aria-hidden={name !== page} className={styles.lead}>
            {authPages[name].lead}
          </p>
        ))}
      </div>
    </div>
  );
}
