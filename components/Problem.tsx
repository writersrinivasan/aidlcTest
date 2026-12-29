"use client";
export default function Problem() {
  const mules = [[640, 70], [640, 170], [640, 270]];
  return (
    <section>
      <div className="hero">
        <h1>Stolen money leaves in seconds. The fraud check arrives later.</h1>
        <p className="lead">A customer is tricked into paying a stranger. The money lands in a “mule” account, splits, and is gone before an alert is read. We take this banking problem through the AI-Driven Development Life Cycle (AI-DLC).</p>
        <div className="row"><a className="btn primary" href="#pipeline">Run the AI-DLC pipeline</a><a className="btn" href="#agent">See the agent decide</a></div>
      </div>
      <figure className="panel flowfig">
        <div className="scroll">
        <svg viewBox="0 0 960 350" role="img" aria-label="Money flows from the victim through MuleShield to a mule account, then splits across three accounts and is withdrawn">
          <g fill="none" strokeWidth="5" className="flowlines">
            <path d="M130 170H400" stroke="#2563EB" />
            <path d="M400 170C520 170 520 70 610 70" stroke="#C81E5B" /><path d="M400 170H610" stroke="#C81E5B" /><path d="M400 170C520 170 520 270 610 270" stroke="#C81E5B" />
            {mules.map(([, y]) => <path key={y} d={`M670 ${y}C750 ${y} 760 170 830 170`} stroke="#C81E5B" />)}
          </g>
          <g className="nodes">
            <circle cx="90" cy="170" r="42" fill="#2563EB" /><text x="90" y="176">₹</text>
            <path d="M250 112l52 20v42c0 34-24 56-52 68-28-12-52-34-52-68v-42z" fill="#0B8263" /><path d="M228 174l16 17 30-35" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="425" cy="170" r="42" fill="#C81E5B" /><text x="425" y="177">Mule</text>
            {mules.map(([x, y]) => <circle key={y} cx={x} cy={y} r="28" fill="#fff" stroke="#C81E5B" strokeWidth="5" />)}
            <rect x="828" y="134" width="96" height="72" rx="12" fill="#172342" /><text x="876" y="176">Cash</text>
          </g>
          <g className="labels">
            <text x="90" y="240">Customer pays</text><text x="250" y="270">MuleShield checks</text><text x="250" y="292">before money leaves</text>
            <text x="425" y="240">Collects from many</text><text x="640" y="330">Splits across accounts</text><text x="876" y="240">Withdrawn</text>
          </g>
        </svg>
        </div>
        <figcaption>Illustration of the pattern, using no real accounts.</figcaption>
      </figure>
      <div className="three">
        <div><h3>What goes wrong today</h3><p>Checks look at the sender, who is genuine. The warning signs are on the receiving account.</p></div>
        <div><h3>What the bank needs</h3><p>A judgement on the receiving account before the money leaves, with reasons a person can defend.</p></div>
        <div><h3>What must not happen</h3><p>Honest new customers blocked, or an AI making the final call on someone&apos;s money.</p></div>
      </div>
    </section>
  );
}
