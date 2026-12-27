import "server-only";

/* The only way out to the model. The address is fixed and redirects are
   refused, so the key goes nowhere else. Neither the key, the question nor
   the answer of the provider is logged; what went wrong is told by a code. */

const address = "https://openrouter.ai/api/v1/chat/completions";
/* Free models are often busy and say so at once. A few more tries help; after
   the last moment none is started, so the seller does not wait forever.
   `patience` is for one answer. Each pace stays under maxDuration of its page. */
const paces = {
  normal: { tries: 6, pause: 8_000, lastStart: 45_000, patience: 45_000, tokens: 4000 },
  /* The chat, where somebody is watching: about 20 seconds at worst. */
  quick: { tries: 2, pause: 1_500, lastStart: 5_000, patience: 15_000, tokens: 1500 },
};
type Pace = (typeof paces)[keyof typeof paces];

export type AskFailure = "key" | "credit" | "limit" | "timeout" | "service" | "model" | "answer";
export type Asked = { ok: true; text: string } | { ok: false; reason: AskFailure };
type Attempt = Asked & { again?: boolean };

type Question = {
  system: string;
  text: string;
  /** A data address. The private address of the photo is never handed out. */
  image?: string;
  /** For an answer in a fixed form. */
  schema?: { name: string; schema: object };
  /** Earlier messages. */
  last?: readonly { role: "user" | "assistant"; content: string }[];
  /** Only providers that neither keep nor learn from what they are sent. Without one nothing is sent. */
  unkept?: boolean;
  /** Fewer tries, less waiting and a shorter answer. */
  quick?: boolean;
};

function reasonOf(status: unknown): AskFailure {
  if (status === 401 || status === 403) return "key";
  if (status === 402) return "credit";
  // No such model, or none that keeps the promise asked for.
  if (status === 404) return "model";
  if (status === 429) return "limit";
  if (status === 408 || status === 504) return "timeout";
  return "service";
}

/** A model that is busy names its provider. Without a name the limit is ours, and asking again is no use. */
function refused(error: { code?: unknown; metadata?: { provider_name?: unknown } } | undefined, status: number): Attempt {
  const reason = reasonOf(error?.code ?? status);
  const again = Boolean(error?.metadata?.provider_name) && (reason === "limit" || reason === "service");
  return { ok: false, reason, again };
}

type Writer = { key: string; model: string };

export async function ask(writer: Writer, question: Question): Promise<Asked> {
  const start = Date.now();
  const pace = paces[question.quick ? "quick" : "normal"];
  for (let turn = 1; ; turn += 1) {
    const { again, ...answer } = await askOnce(writer, question, pace);
    if (!again || turn === pace.tries || Date.now() - start + pace.pause > pace.lastStart) return answer;
    await new Promise((resolve) => setTimeout(resolve, pace.pause));
  }
}

async function askOnce({ key, model }: Writer, question: Question, pace: Pace): Promise<Attempt> {
  try {
    const response = await fetch(address, {
      method: "POST",
      redirect: "error",
      cache: "no-store",
      signal: AbortSignal.timeout(pace.patience),
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        max_tokens: pace.tokens,
        temperature: 0.3,
        reasoning: { effort: "low", exclude: true },
        ...(question.schema && { response_format: { type: "json_schema", json_schema: { ...question.schema, strict: true } } }),
        // The fastest provider first, never above these dollars per million tokens.
        ...(question.unkept && {
          provider: { zdr: true, data_collection: "deny", sort: "latency", max_price: { prompt: 1, completion: 3 } },
        }),
        messages: [
          { role: "system", content: question.system },
          ...(question.last ?? []),
          {
            role: "user",
            content: question.image
              ? [
                  { type: "text", text: question.text },
                  { type: "image_url", image_url: { url: question.image } },
                ]
              : question.text,
          },
        ],
      }),
    });
    if (!response.ok) return refused((await response.json().catch(() => undefined))?.error, response.status);
    const body = await response.json();
    // A provider can fail after the status was sent.
    const failure = body?.error ?? body?.choices?.[0]?.error;
    if (failure) return refused(failure, response.status);
    // Cut off in the middle of a sentence.
    if (body?.choices?.[0]?.finish_reason === "length") return { ok: false, reason: "answer" };
    const text = body?.choices?.[0]?.message?.content;
    return typeof text === "string" && text.trim() ? { ok: true, text } : { ok: false, reason: "answer" };
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    if (name === "TimeoutError" || name === "AbortError") return { ok: false, reason: "timeout" };
    return { ok: false, reason: error instanceof SyntaxError ? "answer" : "service" };
  }
}
