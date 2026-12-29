"use client";
import { useState } from "react";

const LAYERS = [
  { id: "ui", name: "Experience", tech: "Next.js, React", color: "#2563EB", role: "Shows the pipeline and the agent, and collects human decisions.", why: "People can only stay accountable if they can see what the AI did.", file: "components/", inn: "Clicks and questions", out: "Live events" },
  { id: "orch", name: "Orchestration", tech: "LangGraph", color: "#5B3DE8", role: "Runs steps in order, branches on risk, pauses for approval and resumes.", why: "The path is written in code, so it can be tested and drawn.", file: "lib/pipeline.ts, lib/agent.ts", inn: "A payment or an intent", out: "State after each step" },
  { id: "llm", name: "Reasoning", tech: "Groq, your key", color: "#C81E5B", role: "Drafts artifacts and explains outcomes in plain words.", why: "It can be swapped or lost without changing a single outcome.", file: "lib/llm.ts", inn: "Facts and policies", out: "Cited explanation" },
  { id: "rag", name: "Knowledge", tech: "RAG", color: "#B85C00", role: "Finds the policy text that applies and gives it to the model.", why: "The model answers from the bank's policy, not from memory.", file: "lib/rag.ts", inn: "A search query", out: "Top 3 passages" },
  { id: "mcp", name: "Tools", tech: "MCP", color: "#0B8263", role: "Connects the agent to account profile, velocity and fund trace.", why: "One standard connection means a new tool needs no new agent code path to reach it.", file: "lib/mcp.ts", inn: "Tool name and account", out: "Structured data" },
  { id: "rules", name: "Guardrails", tech: "Fixed rules, human review", color: "#172342", role: "Sets the score and outcome, and sends every hold to an analyst.", why: "The same input always gives the same outcome.", file: "lib/risk.ts", inn: "Signals", out: "Release, step-up or hold" },
];
const TRIP = [
  ["ui", "A payment of ₹1,85,000 arrives."],
  ["orch", "LangGraph starts the run and picks the first step."],
  ["mcp", "MCP tools return the account's age, senders and pass-through."],
  ["rules", "Rules see enough risk to look further."],
  ["mcp", "MCP traces the money. It leads to a confirmed mule."],
  ["rules", "Final score is 100, so the outcome is a hold."],
  ["rag", "RAG finds the hold policy and the scam pattern."],
  ["llm", "Groq writes the reason, citing those policies."],
  ["ui", "The analyst sees everything and makes the final decision."],
] as const;

export default function Architecture() {
  const [sel, setSel] = useState("orch");
  const [step, setStep] = useState(-1);
  const layer = LAYERS.find((l) => l.id === sel)!;
  const go = (n: number) => { setStep(n); if (n >= 0) setSel(TRIP[n][0]); };
  return (
    <section>
      <div className="head"><div><h1>Six layers, one payment</h1><p>Choose a layer to see its job, or follow a payment through them.</p></div></div>
      <div className="arch">
        <div className="stack">
          {LAYERS.map((l, i) => (
            <button key={l.id} aria-pressed={sel === l.id} className="layer" style={{ "--c": l.color, "--i": i } as React.CSSProperties} onClick={() => { setSel(l.id); setStep(-1); }}>
              <strong>{l.name}</strong><span>{l.tech}</span>
            </button>
          ))}
        </div>
        <div className="panel layerinfo" style={{ "--c": layer.color } as React.CSSProperties}>
          <h2>{layer.name}</h2><p className="lead">{layer.role}</p>
          <div className="io"><div><b>In</b>{layer.inn}</div><svg viewBox="0 0 40 20" aria-hidden><path d="M2 10h32m-8-7 8 7-8 7" /></svg><div><b>Out</b>{layer.out}</div></div>
          <p>{layer.why}</p><p className="small">Code: <code>{layer.file}</code></p>
          <div className="trip">
            <p aria-live="polite">{step < 0 ? "Follow the “safe account” scam payment." : <><b>{step + 1} of {TRIP.length}</b> {TRIP[step][1]}</>}</p>
            <div className="row">
              <button className="primary" onClick={() => go(step + 1 < TRIP.length ? step + 1 : 0)}>{step < 0 ? "Follow a payment" : step + 1 < TRIP.length ? "Next step" : "Start over"}</button>
              {step > 0 && <button onClick={() => go(step - 1)}>Back</button>}
            </div>
          </div>
        </div>
      </div>

      <div className="two">
        <figure className="panel">
          <h2>RAG: look it up, then answer</h2>
          <div className="scroll"><svg viewBox="0 0 520 250" role="img" aria-label="A question searches 14 policy passages, the best 3 are given to the model, which writes a cited answer" className="mini">
            <g fill="none" stroke="#B85C00" strokeWidth="3"><path d="M112 125h38" /><path d="M262 125h36" /><path d="M390 125h28" /></g>
            <rect x="8" y="90" width="104" height="70" rx="12" fill="#2563EB" /><text x="60" y="131" className="w">Question</text>
            <g>{Array.from({ length: 14 }, (_, i) => <rect key={i} x={154 + (i % 4) * 27} y={62 + Math.floor(i / 4) * 33} width="22" height="27" rx="4" fill={[2, 5, 11].includes(i) ? "#B85C00" : "#F3D9BC"} />)}</g>
            <text x="206" y="222">14 passages</text>
            {[0, 1, 2].map((i) => <rect key={i} x={302 + i * 9} y={82 + i * 13} width="66" height="60" rx="7" fill="#B85C00" stroke="#fff" strokeWidth="2" />)}
            <text x="344" y="222">Best 3</text>
            <rect x="420" y="90" width="92" height="70" rx="12" fill="#C81E5B" /><text x="466" y="121" className="w">Cited</text><text x="466" y="142" className="w">answer</text>
          </svg></div>
          <figcaption>This demo ranks passages by keyword (BM25). A production system would usually add vector search.</figcaption>
        </figure>
        <figure className="panel">
          <h2>MCP: one socket for every tool</h2>
          <div className="scroll"><svg viewBox="0 0 520 250" role="img" aria-label="The agent uses one MCP client to reach three tools on the bank tools server" className="mini">
            <g fill="none" stroke="#0B8263" strokeWidth="3"><path d="M118 125h52" /><path d="M262 125c40 0 30-78 66-78" /><path d="M262 125h66" /><path d="M262 125c40 0 30 78 66 78" /></g>
            <rect x="8" y="90" width="110" height="70" rx="12" fill="#5B3DE8" /><text x="63" y="131" className="w">Agent</text>
            <circle cx="216" cy="125" r="46" fill="#0B8263" /><text x="216" y="131" className="w">MCP</text>
            {[["Account profile", 20], ["Velocity", 98], ["Fund trace", 176]].map(([t, y]) => <g key={t}><rect x="328" y={y} width="184" height="54" rx="12" fill="#DDF3EB" /><text x="420" y={Number(y) + 33}>{t}</text></g>)}
          </svg></div>
          <figcaption>The client and server here use the real MCP protocol, joined in memory. Production would run the server separately.</figcaption>
        </figure>
      </div>
    </section>
  );
}
