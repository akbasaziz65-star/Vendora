/** Fragments are public, shareable links. The demo IDs stay internal. */
export const stepLinks = {
  store: "magaza",
  photo: "fotograf",
  review: "onay",
} as const;

export type StepId = keyof typeof stepLinks;
