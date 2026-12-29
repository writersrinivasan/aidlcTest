"use client";
import { useState } from "react";
import { PAYMENTS } from "@/lib/bank";
import { streamPost, useGroq } from "@/lib/client";
import type { Decision, Signal } from "@/lib/risk";
import Markdown from "./Markdown";

type Tool = { name: string; args: object; result: object };
type Run = { seen: string[]; active: string; tools: Tool[]; score?: number; signals: Signal[]; decision?: Decision; passages: { id: string; title: string; text: string; score: number }[]; text: string; source?: string; note?: string; error?: string };
const EMPTY: Run = { seen: [], active: "", tools: [], signals: [], passages: [], text: "" };
const NODES = [["gather", "Gather", "MCP tools"], ["rules", "Score", "Fixed rules"], ["trace_step", "Trace money", "MCP, only if risky"], ["retrieve", "Find policy", "RAG"], ["explain", "Explain", "Groq"]];
const OUT: Record<Decision, [string, string]> = { release: ["Release", "Goes through with no extra step."], step_up: ["Step-up check", "Warn the customer and ask the purpose."], hold: ["Hold", "A fraud analyst makes the final decision."] };

export default function Agent() {
  const groq = useGroq();
  const [picked, setPicked] = useState("");
  const [busy, setBusy] = useState(false);
  const [run, setRun] = useState<Run>(EMPTY);
  const [verdict, setVerdict] = useState("");

  async function start(paymentId: string) {
    setPicked(paymentId); setBusy(true); setRun(EMPTY); setVerdict("");
    try {
      await streamPost("/api/agent", { paymentId }, groq, (e) =>
        setRun((r) => {
          if (e.type === "node") return { ...r, active: e.node, seen: [...new Set([...r.seen, e.node])], tools: e.tool ? [...r.tools, e.tool] : r.tools, ...(e.signals ? { score: e.score, signals: e.signals, decision: e.decision } : {}), ...(e.passages ? { passages: e.passages } : {}) };
          if (e.type === "token") return { ...r, text: r.text + e.text };
          if (e.type === "explain_reset") return { ...r, text: "", note: e.note };
          if (e.type === "explained") return { ...r, source: e.source, active: "" };
          if (e.type === "error") return { ...r, error: e.message, active: "" };
          return r;
        }));
    } catch (e) {
      setRun((r) => ({ ...r, active: "", error: e instanceof Error ? e.message : "The run failed. Try again." }));
    }
    setBusy(false);
  }

  return (
    <section>
      <div className="head"><div><h1>Send a payment, watch the agent work</h1><p>All customers and accounts are made up. Steps are slowed down so you can follow them.</p></div></div>
      <div className="three cards">
        {PAYMENTS.map((p) => (
          <button key={p.id} className="pay" aria-pressed={picked === p.id} disabled={busy} onClick={() => start(p.id)}>
            <span className="amount">₹{p.amount.toLocaleString("en-IN")}</span><strong>{p.title}</strong><span>{p.story}</span>
          </button>
        ))}
      </div>
      <ol className="agentgraph">
        {NODES.map(([id, name, by]) => {
          const skipped = id === "trace_step" && !!run.source && !run.seen.includes(id);
          return <li key={id} className={run.active === id ? "active" : run.seen.includes(id) ? "done" : ""}><strong>{name}</strong><span>{skipped ? "Skipped, low risk" : id === "explain" && !groq.key ? "Rule-based, no key" : by}</span></li>;
        })}
      </ol>
      {run.error && <p className="alert" role="alert">{run.error}</p>}
      {!picked && <p className="empty">Choose a payment above to start.</p>}
      {run.score !== undefined && run.decision && (
        <div className="two results">
          <div className={`panel verdict ${run.decision}`}>
            <div className="scoreline"><span className="score">{run.score}</span><div><h2>{OUT[run.decision][0]}</h2><p>{OUT[run.decision][1]}</p></div></div>
            <div className="meter" role="img" aria-label={`Risk score ${run.score} of 100`}><i style={{ left: `${run.score}%` }} /></div>
            <div className="meterlabels"><span>Release</span><span>Step-up</span><span>Hold</span></div>
            {run.signals.length ? <ul className="signals">{run.signals.map((s) => <li key={s.label} title={`${s.label}: ${s.points} points`}><span>{s.label}</span><b>+{s.points}</b><i style={{ width: `${s.points * 4}%` }} /></li>)}</ul> : <p>No risk signal fired.</p>}
            {run.decision === "hold" && run.source && (
              <div className="analyst"><b>{verdict || "Analyst decision"}</b>{!verdict && <div className="row"><button className="primary" onClick={() => setVerdict("You confirmed the hold.")}>Confirm hold</button><button onClick={() => setVerdict("You released the payment.")}>Release payment</button></div>}</div>
            )}
          </div>
          <div className="panel">
            <h2>Why</h2>
            {run.note && <p className="alert">{run.note} Showing the rule-based explanation.</p>}
            {run.text ? <Markdown>{run.text}</Markdown> : <div className="skeleton"><i /><i /><i /></div>}
            {run.source && <p className="small">{run.source === "live" ? "Written live by Groq from the evidence below." : "Rule-based explanation. Add a Groq key for one written by the model."}</p>}
            <h3>Policies found by RAG</h3>
            {run.passages.map((p) => <details key={p.id}><summary><b>{p.id}</b> {p.title}<span>match {p.score}</span></summary><p>{p.text}</p></details>)}
            <h3>Tools called over MCP</h3>
            {run.tools.map((t) => <details key={t.name}><summary><code>{t.name}</code></summary><pre>{JSON.stringify(t.result, null, 2)}</pre></details>)}
          </div>
        </div>
      )}
    </section>
  );
}
