/** Keyword retrieval (BM25) over a small corpus written for this demo. */
export const CORPUS = [
  { id: "POL-01", title: "Holding a payment", text: "A payment scoring 70 or more is held before money leaves the bank. The agent recommends the hold, and a fraud analyst must confirm or release it. The agent never makes a final hold decision." },
  { id: "POL-02", title: "Step-up check", text: "A payment scoring 40 to 69 triggers a step-up check. The customer sees a specific warning about the receiving account and confirms the purpose of the payment before it continues." },
  { id: "POL-03", title: "Telling the customer", text: "Customer messages describe the risk in plain words, avoid accusing the payee, and never reveal the detection rules or thresholds." },
  { id: "POL-04", title: "Audit record", text: "Every recommendation stores the signals, the score, the policies retrieved, the explanation and the name of the person who decided." },
  { id: "TYP-01", title: "Safe account scam", text: "A caller poses as bank staff or police and tells the customer to move savings to a safe account. The receiving account is usually new, collects from many senders and empties fast." },
  { id: "TYP-02", title: "Mule account pattern", text: "Mule accounts show many different senders in a short time, high pass-through where money leaves almost as soon as it arrives, shared devices, and links to confirmed mule accounts." },
  { id: "TYP-03", title: "Honest new accounts", text: "Students, freelancers and new arrivals often have young accounts and first payments. Account age alone is weak evidence. Check senders, pass-through and links before adding friction." },
  { id: "TYP-04", title: "Low-risk repeat payment", text: "Rent, salary and bill payments to an old, regularly paid account carry low risk and should be released without delay." },
  { id: "DLC-01", title: "What AI-DLC is", text: "AI-DLC, the AI-Driven Development Life Cycle, has three phases: Inception, Construction and Operations. AI drafts the plan, asks questions and does the work. People validate at each gate and stay accountable." },
  { id: "DLC-02", title: "Units of work and bolts", text: "AI-DLC splits an intent into loosely coupled units of work. Each unit is built in bolts, short cycles measured in hours or days, which replace multi-week sprints." },
  { id: "DLC-03", title: "AI-DLC compared with AI SDLC", text: "In an AI SDLC, people run the familiar phases and use AI as an assistant inside each one. In AI-DLC, AI drives the workflow and people approve it. AI SDLC is easier to adopt. AI-DLC carries context across the whole life cycle." },
  { id: "DLC-04", title: "Mob elaboration", text: "In mob elaboration, product, engineering, risk and operations people sit together while AI proposes requirements, stories and units. They correct it on the spot rather than passing documents between teams." },
  { id: "ARC-01", title: "How MuleShield uses RAG, MCP and LangGraph", text: "LangGraph controls the order of steps. RAG retrieves the policy text that applies. MCP is the standard connection to bank tools such as account profile, velocity and fund trace. Fixed rules calculate the score, and the Groq model explains it." },
  { id: "ARC-02", title: "Why rules decide and the model explains", text: "Language models can vary between runs. A bank needs the same input to give the same outcome, so fixed rules set the score and decision while the model writes the explanation." },
];
const STOP = new Set("a an the is are was be to of in and or for on it its this that with as at by from what how why when who does do can which i we you before not".split(" "));
const words = (s: string) => (s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => !STOP.has(w)).map((w) => (w.length > 3 ? w.replace(/s$/, "") : w));
const docs = CORPUS.map((d) => ({ ...d, tokens: words(`${d.title} ${d.title} ${d.text}`) }));
const avg = docs.reduce((n, d) => n + d.tokens.length, 0) / docs.length;

export type Passage = { id: string; title: string; text: string; score: number };

export function retrieve(query: string, k = 3): Passage[] {
  const terms = [...new Set(words(query))];
  return docs
    .map((d) => {
      let score = 0;
      for (const t of terms) {
        const tf = d.tokens.filter((w) => w === t).length;
        if (!tf) continue;
        const df = docs.filter((x) => x.tokens.includes(t)).length;
        score += Math.log(1 + (docs.length - df + 0.5) / (df + 0.5)) * ((tf * 2.2) / (tf + 1.2 * (0.25 + (0.75 * d.tokens.length) / avg)));
      }
      return { id: d.id, title: d.title, text: d.text, score: Math.round(score * 10) / 10 };
    })
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, k);
}
