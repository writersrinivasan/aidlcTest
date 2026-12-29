import { readKey } from "@/lib/llm";

/** Checks a key against Groq's model list, which uses no tokens. */
export async function POST(req: Request) {
  const key = readKey(req);
  if (!key) return Response.json({ ok: false, message: "Paste a key first." });
  try {
    const res = await fetch("https://api.groq.com/openai/v1/models", { headers: { authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) });
    if (res.ok) return Response.json({ ok: true, message: "Key works. Runs will now use Groq." });
    return Response.json({ ok: false, message: res.status === 401 ? "Groq rejected this key. Check it was copied in full." : `Groq returned an error (${res.status}).` });
  } catch {
    return Response.json({ ok: false, message: "Could not reach Groq. Check the network." });
  }
}
