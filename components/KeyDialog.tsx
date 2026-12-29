"use client";
import { useEffect, useRef, useState } from "react";
import type { Groq } from "@/lib/client";
import { MODELS } from "@/lib/stages";

export default function KeyDialog({ groq, save, close }: { groq: Groq; save: (g: Groq) => void; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [key, setKey] = useState(groq.key);
  const [model, setModel] = useState(groq.model);
  const [status, setStatus] = useState<{ ok?: boolean; message: string } | null>(null);
  useEffect(() => { if (!ref.current?.open) ref.current?.showModal(); }, []);

  async function check(e: React.FormEvent) {
    e.preventDefault();
    setStatus({ message: "Checking…" });
    try {
      const res = await fetch("/api/key", { method: "POST", headers: { "x-groq-key": key.trim() } });
      const result = await res.json();
      setStatus(result);
      if (result.ok) save({ key: key.trim(), model });
    } catch {
      setStatus({ ok: false, message: "The key could not be checked. It must be plain text with no spaces." });
    }
  }

  return (
    <dialog ref={ref} onClose={close} className="dialog" aria-labelledby="keytitle">
      <form onSubmit={check}>
        <h2 id="keytitle">Use your own Groq key</h2>
        <p>With a key, Groq writes the pipeline stages and explanations live. Without one, you see prepared content.</p>
        <label>API key<input type="password" autoComplete="off" value={key} onChange={(e) => setKey(e.target.value)} placeholder="gsk_…" /></label>
        <label>Model<select value={model} onChange={(e) => setModel(e.target.value)}>{MODELS.map((m) => <option key={m.id} value={m.id}>{m.label}</option>)}</select></label>
        <p className="small">The key stays in this browser tab until you close it. It is sent to this app&apos;s server with each request, and the server does not save it. <a href="https://console.groq.com/keys" target="_blank" rel="noreferrer">Get a key</a></p>
        <p role="status" className={status?.ok === false ? "bad" : "good"}>{status?.message}</p>
        <div className="row">
          <button className="primary">Check and save</button>
          <button type="button" onClick={() => ref.current?.close()}>{status?.ok ? "Done" : "Cancel"}</button>
          {groq.key && <button type="button" onClick={() => { save({ key: "", model }); setKey(""); setStatus({ ok: true, message: "Key removed." }); }}>Remove key</button>}
        </div>
      </form>
    </dialog>
  );
}
