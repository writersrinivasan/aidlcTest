"use client";
import { useState } from "react";

const DIMS: [string, number, number, string][] = [
  ["AI drives the work", 2, 5, "In AI SDLC people start each task. In AI-DLC the AI proposes the next step."],
  ["Context carried between stages", 2, 5, "AI-DLC passes every artifact forward. AI SDLC often restarts in each tool."],
  ["Speed from idea to working software", 3, 5, "Short bolts and fewer handoffs help, if reviewers keep up."],
  ["Record of decisions", 3, 4, "AI-DLC records approvals at each gate as part of the workflow."],
  ["Suits complex older systems", 4, 3, "Undocumented systems need people who know them, so AI assists better than it leads."],
  ["Low AI running cost", 4, 2, "Drafting every stage uses more model calls."],
  ["Easy to adopt", 4, 2, "AI SDLC keeps today's roles. AI-DLC changes roles and meetings."],
  ["Fits today's audits and processes", 5, 3, "Existing controls are usually written around the familiar phases."],
];
const QS: [string, string, string][] = [
  ["What are you building?", "Changes to a complex older system", "Something new or self-contained"],
  ["Can decision-makers meet and review the same day?", "Rarely", "Usually"],
  ["How do your controls work today?", "Fixed sign-offs by phase", "Open to approval gates"],
  ["How well can you test automatically?", "Mostly by hand", "Strong automated tests"],
  ["How experienced is the team with AI tools?", "Just starting", "Use them daily"],
];
const Flow = ({ kind }: { kind: "sdlc" | "dlc" }) => kind === "sdlc" ? (
  <svg viewBox="0 0 520 210" role="img" aria-label="AI SDLC: six phases in a line, led by people, each with its own AI helper">
    <path d="M40 80H480" stroke="#D9730D" strokeWidth="4" />
    {["Plan", "Analyse", "Design", "Build", "Test", "Deploy"].map((t, i) => <g key={t}><circle cx={45 + i * 86} cy="80" r="34" fill="#B85C00" /><text x={45 + i * 86} y="85" className="w">{t}</text><path d={`M${45 + i * 86} 114v24`} stroke="#5B3DE8" strokeWidth="3" strokeDasharray="4 4" /><rect x={25 + i * 86} y="138" width="40" height="28" rx="8" fill="#5B3DE8" /><text x={45 + i * 86} y="157" className="w">AI</text></g>)}
    <text x="260" y="198">People lead, AI helps inside each phase</text>
  </svg>
) : (
  <svg viewBox="0 0 520 210" role="img" aria-label="AI-DLC: three phases joined in a loop, led by AI, with a human gate after each">
    <path d="M80 80H440" stroke="#5B3DE8" strokeWidth="4" /><path d="M440 114C440 176 80 176 80 114" fill="none" stroke="#5B3DE8" strokeWidth="4" strokeDasharray="7 6" />
    {["Inception", "Construction", "Operations"].map((t, i) => <g key={t}><rect x={14 + i * 178} y="46" width="122" height="68" rx="16" fill="#5B3DE8" /><text x={75 + i * 178} y="85" className="w">{t}</text>{i < 2 && <path d={`M${165 + i * 178} 60l20 20-20 20-20-20z`} fill="#B85C00" />}</g>)}
    <path d="M440 122l20 20-20 20-20-20z" fill="#B85C00" /><text x="260" y="198">AI leads, people approve at each diamond</text>
  </svg>
);

export default function Compare() {
  const [tip, setTip] = useState<number | null>(null);
  const [ans, setAns] = useState<(number | null)[]>(QS.map(() => null));
  const answered = ans.filter((a) => a !== null).length;
  const total = ans.reduce<number>((n, a) => n + (a ?? 0), 0);
  const x = (v: number) => 20 + (v - 1) * 90;
  const verdict = answered < QS.length ? null
    : total >= 3 ? ["Start with AI-DLC", "Pick one self-contained product, name who approves each gate, and measure it against a normal project."]
    : total <= -3 ? ["Start with AI SDLC", "Add AI to your current phases, and build up automated tests and team experience first."]
    : ["Use both", "Run AI-DLC on one new, separate piece of work. Keep AI SDLC for the core systems around it."];
  return (
    <section className="compare">
      <div className="head"><div><h1>AI SDLC speeds up each phase. AI-DLC changes who leads.</h1><p>Both keep people accountable. They differ in who moves the work forward.</p></div></div>
      <div className="two">
        <figure className="panel"><h2>AI SDLC</h2><div className="scroll"><Flow kind="sdlc" /></div></figure>
        <figure className="panel"><h2>AI-DLC</h2><div className="scroll"><Flow kind="dlc" /></div></figure>
      </div>

      <figure className="panel">
        <h2>Where each one is stronger</h2>
        <div className="legend"><span><i className="dot dlc" />AI-DLC</span><span><i className="dot sdlc" />AI SDLC</span></div>
        <div className="bells" role="group" aria-label="Scores from 1 to 5">
          {DIMS.map(([name, s, d, why], i) => (
            <div key={name} className="bell" tabIndex={0} onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(null)} onFocus={() => setTip(i)} onBlur={() => setTip(null)} aria-label={`${name}: AI SDLC ${s}, AI-DLC ${d}. ${why}`}>
              <span>{name}</span>
              <svg viewBox="0 0 400 34" aria-hidden>{[1, 2, 3, 4, 5].map((v) => <path key={v} d={`M${x(v)} 0V34`} stroke="#E3E8F2" />)}<path d={`M${x(s)} 17H${x(d)}`} stroke="#A9B4C9" strokeWidth="3" /><circle cx={x(s)} cy="17" r="9" fill="#D9730D" stroke="#fff" strokeWidth="2" /><circle cx={x(d)} cy="17" r="9" fill="#5B3DE8" stroke="#fff" strokeWidth="2" /></svg>
              {tip === i && <div className="tip"><b>AI SDLC {s}, AI-DLC {d}</b>{why}</div>}
            </div>
          ))}
          <div className="bell axis"><span /><div><span>1, weaker</span><span>5, stronger</span></div></div>
        </div>
        <figcaption>Scores are a judgement made for this demo, not measured results. Discuss them with your own team.</figcaption>
        <details><summary>Show as a table</summary><div className="tablewrap"><table><thead><tr><th>Quality</th><th>AI SDLC</th><th>AI-DLC</th><th>Why</th></tr></thead><tbody>{DIMS.map(([n, s, d, w]) => <tr key={n}><td>{n}</td><td>{s}</td><td>{d}</td><td>{w}</td></tr>)}</tbody></table></div></details>
      </figure>

      <div className="panel chooser">
        <div>
          <h2>Which one fits your project?</h2>
          {QS.map(([q, l, r], i) => (
            <fieldset key={q}><legend>{q}</legend><div className="opts">{([[l, -1], ["In between", 0], [r, 1]] as const).map(([t, v]) => <label key={t} className={v < 0 ? "s" : v > 0 ? "d" : "n"}><input type="radio" name={`q${i}`} checked={ans[i] === v} onChange={() => setAns((a) => a.map((o, j) => (j === i ? v : o)))} /><span>{t}</span></label>)}</div></fieldset>
          ))}
        </div>
        <div className="scale">
          <svg viewBox="0 0 360 250" role="img" aria-label={`Balance: ${total === 0 ? "level" : total > 0 ? "leaning to AI-DLC" : "leaning to AI SDLC"}`}>
            <path d="M180 70V222M120 224H240" stroke="#172342" strokeWidth="8" strokeLinecap="round" />
            <g className="beam" style={{ transform: `rotate(${total * 3.2}deg)` }}><path d="M60 70H300" stroke="#172342" strokeWidth="8" strokeLinecap="round" />
              <g className="pan" style={{ transform: `rotate(${total * -3.2}deg)`, transformOrigin: "60px 70px" }}><path d="M60 70 24 130H96Z" fill="none" stroke="#A9B4C9" strokeWidth="3" /><path d="M8 130H112A52 34 0 0 1 8 130Z" fill="#B85C00" /><text x="60" y="150" className="w">AI SDLC</text></g>
              <g className="pan" style={{ transform: `rotate(${total * -3.2}deg)`, transformOrigin: "300px 70px" }}><path d="M300 70 264 130H336Z" fill="none" stroke="#A9B4C9" strokeWidth="3" /><path d="M248 130H352A52 34 0 0 1 248 130Z" fill="#5B3DE8" /><text x="300" y="150" className="w">AI-DLC</text></g>
            </g><circle cx="180" cy="70" r="11" fill="#172342" />
          </svg>
          <div aria-live="polite">{verdict ? <><h2>{verdict[0]}</h2><p>{verdict[1]}</p></> : <p>{answered} of {QS.length} answered</p>}</div>
          {answered > 0 && <button onClick={() => setAns(QS.map(() => null))}>Clear answers</button>}
        </div>
      </div>
    </section>
  );
}
