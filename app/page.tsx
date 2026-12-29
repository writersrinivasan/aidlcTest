"use client";
import { useEffect, useState } from "react";
import Agent from "@/components/Agent";
import Architecture from "@/components/Architecture";
import Assistant from "@/components/Assistant";
import Compare from "@/components/Compare";
import KeyDialog from "@/components/KeyDialog";
import Pipeline from "@/components/Pipeline";
import Problem from "@/components/Problem";
import { GroqContext, type Groq } from "@/lib/client";
import { MODELS } from "@/lib/stages";

const TABS = [["problem", "Problem"], ["pipeline", "Pipeline"], ["architecture", "Architecture"], ["agent", "Agent"], ["compare", "Compare"]] as const;
type Tab = (typeof TABS)[number][0];

export default function Page() {
  const [tab, setTab] = useState<Tab>("problem");
  const [groq, setGroq] = useState<Groq>({ key: "", model: MODELS[0].id });
  const [keyOpen, setKeyOpen] = useState(false);

  useEffect(() => {
    const saved = sessionStorage.getItem("groq");
    if (saved) setGroq(JSON.parse(saved));
    const sync = () => {
      const h = location.hash.slice(1);
      setTab(TABS.find(([id]) => id === h)?.[0] ?? "problem");
      window.scrollTo(0, 0);
    };
    sync();
    addEventListener("hashchange", sync);
    return () => removeEventListener("hashchange", sync);
  }, []);

  const save = (g: Groq) => {
    setGroq(g);
    sessionStorage.setItem("groq", JSON.stringify(g));
  };
  const panels: Record<Tab, React.ReactNode> = { problem: <Problem />, pipeline: <Pipeline />, architecture: <Architecture />, agent: <Agent />, compare: <Compare /> };

  return (
    <GroqContext.Provider value={{ ...groq, openKey: () => setKeyOpen(true) }}>
      <header className="top">
        <a className="brand" href="#problem">MuleShield</a>
        <nav aria-label="Sections">
          {TABS.map(([id, name]) => <a key={id} href={`#${id}`} aria-current={tab === id ? "page" : undefined}>{name}</a>)}
        </nav>
        <button className={`keybtn ${groq.key ? "on" : ""}`} onClick={() => setKeyOpen(true)}>{groq.key ? "Groq connected" : "Add Groq key"}</button>
      </header>
      {/* Panels stay mounted so a pipeline run survives switching tabs. */}
      <main>{TABS.map(([id]) => <div key={id} hidden={tab !== id}>{panels[id]}</div>)}</main>
      <Assistant />
      {keyOpen && <KeyDialog groq={groq} save={save} close={() => setKeyOpen(false)} />}
    </GroqContext.Provider>
  );
}
