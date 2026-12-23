/** One frame of the way between the two account pages, as every part sees it. */
export type Scene = {
  /** 0 is the login page, 1 the sign-up page. */
  at: number;
  /** 1 is the top speed of an undisturbed trip. Below 0 it leads back to the
   *  login page. */
  pace: number;
  /** Change of `pace` per second. */
  push: number;
  /** The page that was asked for last, and the one in the document. */
  goal: number;
  shown: number;
  /** Seconds since the trip began. */
  time: number;
  /** Two columns, or one with a wipe. */
  wide: boolean;
};

export type ScenePart = {
  /** Reads the layout, which transforms never change. */
  measure(wide: boolean): void;
  /** Draws a frame. False once nothing in it moves on its own any more. */
  step(scene: Scene, dt: number): boolean;
  /** Back to the plain styles. */
  clear(): void;
};

/** A part that passes over the form and can hide it completely. */
export type CoverPart = ScenePart & {
  /** The form is hidden from this place of the way to the mirrored one. */
  cover(): number;
};
