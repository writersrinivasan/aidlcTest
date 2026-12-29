import { z } from "zod";
import { buildAgent } from "@/lib/agent";
import { PAYMENTS } from "@/lib/bank";
import { ndjson, readKey } from "@/lib/llm";

export const maxDuration = 60;

const Body = z.object({ paymentId: z.string().optional(), question: z.string().max(600).optional(), model: z.string().optional() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  const payment = PAYMENTS.find((p) => p.id === parsed.data?.paymentId) ?? null;
  const question = parsed.data?.question?.trim() ?? "";
  if (!payment && !question) return Response.json({ error: "Choose a payment or ask a question." }, { status: 400 });
  const agent = buildAgent(readKey(req), parsed.data?.model);
  return ndjson(async (send) => {
    for await (const event of await agent.stream({ payment, question }, { streamMode: "custom", signal: req.signal })) send(event);
  });
}
