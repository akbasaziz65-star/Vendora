/**
 * Quiet line between the parts of the overview. A shortcut that is pointed at
 * tells which card holds the same thing, and that card stirs a little. Nobody
 * depends on an answer, and nothing is stored.
 */
export type Topic = "queue" | "listings" | "answers" | "summary";

type Answer = (on: boolean) => void;

const answers = new Map<Topic, Set<Answer>>();

export function signal(topic: Topic, on: boolean) {
  answers.get(topic)?.forEach((answer) => answer(on));
}

/** Returns the function that stops listening. */
export function onSignal(topic: Topic, answer: Answer) {
  const all = answers.get(topic) ?? new Set<Answer>();
  all.add(answer);
  answers.set(topic, all);
  return () => {
    all.delete(answer);
  };
}
