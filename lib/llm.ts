import { ChatGroq } from "@langchain/groq";
import { DEFAULT_PROBLEM, MODELS } from "./stages";

export { DEFAULT_PROBLEM };

/** Builds a Groq client for one request. The key is never stored, logged or checkpointed. */
export function makeModel(key: string | null, model?: string, maxTokens = 1100) {
  if (!key) return null;
  const id = MODELS.some((m) => m.id === model) ? model! : MODELS[0].id;
  return new ChatGroq({
    apiKey: key,
    model: id,
    temperature: 0.3,
    maxTokens,
    maxRetries: 1,
    ...(id.startsWith("openai/gpt-oss") ? { reasoningEffort: "low" as const } : {}),
  });
}

export function readKey(req: Request) {
  const key = req.headers.get("x-groq-key")?.trim();
  return key ? key : null;
}

/** Short, safe message: provider errors can echo part of the key. */
export function llmError(e: unknown) {
  const status = (e as { status?: number })?.status;
  if (status === 401) return "Groq rejected the API key.";
  if (status === 429) return "Groq rate limit reached.";
  if (status === 413) return "The request was too large for this Groq plan.";
  return "Groq could not be reached or returned an error.";
}

/** Streams a reply token by token, dropping any <think> block some models emit. */
export async function streamText(
  model: NonNullable<ReturnType<typeof makeModel>>,
  messages: [string, string][],
  onToken: (t: string) => void,
) {
  let raw = "";
  let sent = 0;
  for await (const chunk of await model.stream(messages, { signal: AbortSignal.timeout(45_000) })) {
    if (typeof chunk.content !== "string") continue;
    raw += chunk.content;
    const visible = raw.replace(/<think>[\s\S]*?(<\/think>\s*|$)/g, "");
    if (visible.length > sent) {
      onToken(visible.slice(sent));
      sent = visible.length;
    }
  }
  const text = raw.replace(/<think>[\s\S]*?(<\/think>\s*|$)/g, "").trim();
  if (!text) throw new Error("empty reply");
  return text;
}

export function ndjson(run: (send: (e: unknown) => void) => Promise<void>) {
  const enc = new TextEncoder();
  let open = true;
  const stream = new ReadableStream({
    async start(c) {
      const send = (e: unknown) => {
        if (open) c.enqueue(enc.encode(JSON.stringify(e) + "\n"));
      };
      try {
        await run(send);
      } catch (e) {
        console.error("run failed:", e instanceof Error ? e.name : "unknown");
        send({ type: "error", message: "The run stopped unexpectedly. Start it again." });
      }
      if (open) c.close();
      open = false;
    },
    cancel() {
      open = false;
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
