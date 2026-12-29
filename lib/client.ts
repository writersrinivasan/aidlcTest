"use client";
import { createContext, useContext } from "react";

export type Groq = { key: string; model: string };
export const GroqContext = createContext<Groq & { openKey: () => void }>({ key: "", model: "", openKey: () => {} });
export const useGroq = () => useContext(GroqContext);

/** Posts JSON and calls onEvent for each line of the streamed reply. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function streamPost(url: string, body: object, groq: Groq, onEvent: (e: any) => void, signal?: AbortSignal) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", ...(groq.key ? { "x-groq-key": groq.key } : {}) },
    body: JSON.stringify({ ...body, model: groq.model }),
    signal,
  });
  if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error ?? "The server did not respond. Try again.");
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split("\n");
    buffer = lines.pop()!;
    for (const line of lines) if (line) onEvent(JSON.parse(line));
  }
}
