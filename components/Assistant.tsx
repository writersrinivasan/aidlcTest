"use client";
import { useEffect, useRef, useState } from "react";
import { streamPost, useGroq } from "@/lib/client";
import Markdown from "./Markdown";

type Msg = { q: string; a: string; src?: string; ids: string[] };
const IDEAS = ["What is a bolt?", "How does AI-DLC compare with AI SDLC?", "Why do rules decide and not the model?"];

export default function Assistant() {
  const groq = useGroq();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const end = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "nearest" }); }, [msgs]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    setQ(""); setBusy(true);
    setMsgs((m) => [...m, { q: question, a: "", ids: [] }]);
    const patch = (f: (m: Msg) => Msg) => setMsgs((m) => [...m.slice(0, -1), f(m[m.length - 1])]);
    try {
      await streamPost("/api/agent", { question }, groq, (e) => patch((m) =>
        e.type === "token" ? { ...m, a: m.a + e.text }
        : e.type === "explain_reset" ? { ...m, a: `*${e.note} Showing the matching passages.*\n\n` }
        : e.type === "explained" ? { ...m, src: e.source }
        : e.type === "error" ? { ...m, a: e.message }
        : e.passages ? { ...m, ids: e.passages.map((p: { id: string }) => p.id) } : m));
    } catch (e) {
      patch((m) => ({ ...m, a: e instanceof Error ? e.message : "That did not work. Try again." }));
    }
    setBusy(false);
  }

  if (!open) return <button className="askbtn" onClick={() => setOpen(true)}>Ask the assistant</button>;
  return (
    <aside className="chat" aria-label="Assistant" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="chathead"><h2>Assistant</h2><button onClick={() => setOpen(false)}>Close</button></div>
      <div className="msgs">
        {!msgs.length && <><p>Ask about AI-DLC, the architecture or the fraud policy.</p>{IDEAS.map((i) => <button key={i} className="idea" onClick={() => ask(i)}>{i}</button>)}</>}
        {msgs.map((m, i) => <div key={i}><p className="q">{m.q}</p>{m.a ? <Markdown>{m.a}</Markdown> : <p className="small">Searching…</p>}{m.src && m.ids.length > 0 && <p className="small">{m.src === "live" ? "Groq, using" : "Knowledge base:"} {m.ids.join(", ")}</p>}</div>)}
        <div ref={end} />
      </div>
      <form onSubmit={(e) => { e.preventDefault(); ask(q); }}><input ref={input} aria-label="Your question" placeholder="Your question" maxLength={600} value={q} onChange={(e) => setQ(e.target.value)} /><button className="primary" disabled={busy || !q.trim()}>Ask</button></form>
      {!groq.key && <p className="small">Without a Groq key, you get the matching passages. <button className="link" onClick={groq.openKey}>Add a key</button></p>}
    </aside>
  );
}
