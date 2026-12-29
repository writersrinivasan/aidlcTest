import { Command } from "@langchain/langgraph";
import { z } from "zod";
import { ndjson, readKey } from "@/lib/llm";
import { buildPipeline, type Artifact } from "@/lib/pipeline";
import { DEFAULT_PROBLEM } from "@/lib/stages";

export const maxDuration = 300;

const Body = z.object({
  threadId: z.uuid(),
  model: z.string().optional(),
  problem: z.string().max(2000).optional(),
  resume: z.object({ decision: z.enum(["approve", "revise"]), feedback: z.string().max(1000).optional() }).optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid request." }, { status: 400 });
  const { threadId, model, problem, resume } = parsed.data;
  const key = readKey(req);
  const graph = buildPipeline(key, model);
  const config = { configurable: { thread_id: threadId } };

  if (resume) {
    const snap = await graph.getState(config);
    if (!snap.next?.length) return Response.json({ error: "This run is no longer on the server. Start a new one." }, { status: 409 });
  }
  // Prepared artifacts only describe the built-in problem, so a custom one needs a key.
  const input = resume ? new Command({ resume }) : { problem: (key && problem?.trim()) || DEFAULT_PROBLEM };

  return ndjson(async (send) => {
    let paused = false;
    for await (const [mode, chunk] of await graph.stream(input, { ...config, streamMode: ["updates", "custom"], signal: req.signal, recursionLimit: 60 })) {
      if (mode === "custom") send(chunk);
      else if (chunk.__interrupt__) {
        paused = true;
        send({ type: "gate", gate: chunk.__interrupt__[0].value.gate });
      } else {
        for (const update of Object.values(chunk) as { artifacts?: Record<string, Artifact>; audit?: unknown[] }[]) {
          for (const [stage, artifact] of Object.entries(update?.artifacts ?? {})) send({ type: "stage_done", stage, artifact });
          if (update?.audit) send({ type: "audit", entry: update.audit[0] });
        }
      }
    }
    if (!paused) send({ type: "complete" });
  });
}
