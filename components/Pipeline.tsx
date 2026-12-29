"use client";
import { Fragment, useRef, useState } from "react";
import { streamPost, useGroq } from "@/lib/client";
import { DEFAULT_PROBLEM, PHASES, STAGES } from "@/lib/stages";
import Markdown from "./Markdown";

type Art = { content: string; source?: "live" | "prepared"; note?: string };
type Log = { text: string; at: string };
const gateInfo: Record<string, string> = {
  gate_inception: "Is this the right thing to build?",
  gate_construction: "Is it built correctly and tested?",
  gate_operations: "Is the plan safe to run?",
};

export default function Pipeline() {
  const groq = useGroq();
  const thread = useRef("");
  const [problem, setProblem] = useState(DEFAULT_PROBLEM);
  const [status, setStatus] = useState<"idle" | "running" | "gate" | "done" | "error">("idle");
  const [arts, setArts] = useState<Record<string, Art>>({});
  const [done, setDone] = useState<string[]>([]);
  const [active, setActive] = useState("");
  const [selected, setSelected] = useState("");
  const [passed, setPassed] = useState<string[]>([]);
  const [log, setLog] = useState<Log[]>([]);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const name = (id: string) => STAGES.find((s) => s.id === id)?.name ?? PHASES.find((p) => p.gate === id)?.name + " gate";
  const note = (text: string) => setLog((l) => [{ text, at: new Date().toLocaleTimeString() }, ...l]);

  async function run(resume?: { decision: "approve" | "revise"; feedback?: string }) {
    setError("");
    if (!resume) {
      thread.current = crypto.randomUUID();
      setArts({}); setDone([]); setPassed([]); setLog([]); setSelected("");
    } else if (resume.decision === "approve") setPassed((p) => [...p, active]);
    else {
      const phase = PHASES.find((p) => p.gate === active)!;
      setDone((d) => d.filter((id) => id === "workspace" || STAGES.find((s) => s.id === id)!.phase !== phase.id));
    }
    setStatus("running");
    let ended = false;
    try {
      await streamPost("/api/pipeline", { threadId: thread.current, ...(resume ? { resume } : { problem }) }, groq, (e) => {
        if (e.type === "stage_start") {
          setActive(e.stage); setSelected(e.stage);
          setArts((a) => ({ ...a, [e.stage]: { content: "" } }));
        } else if (e.type === "token") setArts((a) => ({ ...a, [e.stage]: { ...a[e.stage], content: (a[e.stage]?.content ?? "") + e.text } }));
        else if (e.type === "stage_done") {
          setArts((a) => ({ ...a, [e.stage]: e.artifact }));
          setDone((d) => [...new Set([...d, e.stage])]);
          note(`${name(e.stage)} drafted ${e.artifact.source === "live" ? "live by Groq" : "from the prepared artifact"}`);
        } else if (e.type === "audit") note(`${name(e.entry.gate)}: ${e.entry.decision === "approve" ? "approved by you" : `changes requested${e.entry.feedback ? `, “${e.entry.feedback}”` : ""}`}`);
        else if (e.type === "gate") { ended = true; setActive(e.gate); setStatus("gate"); setFeedback(""); }
        else if (e.type === "complete") { ended = true; setActive(""); setStatus("done"); }
        else if (e.type === "error") throw new Error(e.message);
      });
      if (!ended) throw new Error("The run ended early. Start it again.");
    } catch (e) {
      setStatus("error"); setActive("");
      setError(e instanceof Error ? e.message : "The run failed. Start it again.");
    }
  }

  const art = arts[selected];
  const stage = STAGES.find((s) => s.id === selected);
  return (
    <section>
      <div className="head">
        <div><h1>AI drafts each stage. You approve each phase.</h1><p>This is a LangGraph run. It stops at every diamond and waits for a person.</p></div>
        <button className="primary big" disabled={status === "running"} onClick={() => run()}>{status === "idle" ? "Start the pipeline" : status === "running" ? "Running…" : "Start again"}</button>
      </div>
      {status === "idle" && (
        <label className="intent">Problem statement
          <textarea rows={3} value={problem} readOnly={!groq.key} maxLength={2000} onChange={(e) => setProblem(e.target.value)} />
          {!groq.key && <span className="small">Showing prepared artifacts. <button className="link" onClick={groq.openKey}>Add a Groq key</button> to use your own problem statement.</span>}
        </label>
      )}
      {error && <p className="alert" role="alert">{error}</p>}

      <div className="lanes">
        {PHASES.map((p) => {
          const stages = STAGES.filter((s) => s.phase === p.id);
          const waiting = status === "gate" && active === p.gate;
          return (
            <div key={p.id} className={`lane ${p.id}`}>
              <div className="lanehead"><h2>{p.name}</h2><p>{p.question}</p><p className="small">{p.ritual}</p></div>
              <div className="track">
                {stages.map((s) => {
                  const st = active === s.id ? "active" : done.includes(s.id) ? "done" : "todo";
                  return (
                    <Fragment key={s.id}>
                      <button className={`stage ${st} ${selected === s.id ? "sel" : ""}`} disabled={!arts[s.id]} onClick={() => setSelected(s.id)}>
                        <strong>{s.name}</strong><span>{st === "active" ? "Drafting…" : s.short}</span>
                      </button>
                      <i className={`wire ${done.includes(s.id) ? "on" : ""}`} aria-hidden />
                    </Fragment>
                  );
                })}
                <div className={`gate ${waiting ? "waiting" : ""} ${passed.includes(p.gate) ? "passed" : ""}`}>
                  <svg viewBox="0 0 80 80" aria-hidden><path d="M40 4 76 40 40 76 4 40Z" />{passed.includes(p.gate) ? <path className="tick" d="m27 41 9 9 17-19" /> : <g className="person"><circle cx="40" cy="32" r="8" /><path d="M25 55c2-18 28-18 30 0z" /></g>}</svg>
                  <span>{passed.includes(p.gate) ? "Approved" : waiting ? "Your turn" : "Human gate"}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {status === "gate" && (
        <div className="decision" role="region" aria-label="Approval needed">
          <div><h2>{gateInfo[active]}</h2><p>Open any stage above to read it, then decide.</p></div>
          <form onSubmit={(e) => { e.preventDefault(); run({ decision: "revise", feedback: feedback.trim() }); }}>
            <input aria-label="What should change" placeholder="What should change?" maxLength={1000} value={feedback} onChange={(e) => setFeedback(e.target.value)} />
            <button disabled={!feedback.trim()}>Request changes</button>
            <button type="button" className="primary" onClick={() => run({ decision: "approve" })}>Approve phase</button>
          </form>
          {!groq.key && <p className="small">Without a key, requesting changes repeats the phase and records your note, but the prepared text stays the same.</p>}
        </div>
      )}
      {status === "done" && <div className="decision finished"><div><h2>All three phases approved</h2><p>What the bank learns in Operations becomes the next intent, back at Inception.</p></div><a className="btn" href="#architecture">See the architecture</a></div>}

      {stage && art && (
        <div className="split">
          <article className={`panel doc ${stage.phase}`}>
            <div className="docmeta"><span>{stage.doc.split("/")[1]}</span><span>{art.source === "live" ? "Written live by Groq" : art.source === "prepared" ? "Prepared artifact" : "Drafting…"}</span></div>
            {art.note && <p className="alert">{art.note}</p>}
            {art.content ? <Markdown>{art.content}</Markdown> : <div className="skeleton" aria-label="Drafting"><i /><i /><i /><i /></div>}
          </article>
          <aside className="panel log"><h3>Audit trail</h3><ol>{log.map((l, i) => <li key={log.length - i}><time>{l.at}</time>{l.text}</li>)}</ol></aside>
        </div>
      )}
    </section>
  );
}
