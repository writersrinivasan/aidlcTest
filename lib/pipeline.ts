import { readFile } from "node:fs/promises";
import path from "node:path";
import { Annotation, Command, END, interrupt, MemorySaver, START, StateGraph, type LangGraphRunnableConfig } from "@langchain/langgraph";
import { llmError, makeModel, streamText } from "./llm";
import { PHASES, STAGES, type Stage } from "./stages";

export type Artifact = { content: string; source: "live" | "prepared"; note?: string };
type Audit = { gate: string; decision: string; feedback: string; at: string };

const State = Annotation.Root({
  problem: Annotation<string>,
  feedback: Annotation<string>({ reducer: (_, b) => b, default: () => "" }),
  artifacts: Annotation<Record<string, Artifact>>({ reducer: (a, b) => ({ ...a, ...b }), default: () => ({}) }),
  audit: Annotation<Audit[]>({ reducer: (a, b) => a.concat(b), default: () => [] }),
});
type S = typeof State.State;

// Survives hot reloads. Use a database-backed checkpointer when running several instances.
const g = globalThis as unknown as { __saver?: MemorySaver };
const checkpointer = (g.__saver ??= new MemorySaver());

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function stageNode(stage: Stage, key: string | null, modelId?: string) {
  return async (state: S, config: LangGraphRunnableConfig) => {
    const write = (e: object) => config.writer?.({ ...e, stage: stage.id });
    write({ type: "stage_start" });
    const model = makeModel(key, modelId);
    let note: string | undefined;

    if (model) {
      const index = STAGES.indexOf(stage);
      const context = STAGES.slice(0, index)
        .filter((s) => state.artifacts[s.id])
        .slice(-3)
        .map((s) => `## ${s.name}\n${state.artifacts[s.id].content.slice(0, 1400)}`)
        .join("\n\n");
      try {
        const content = await streamText(
          model,
          [
            ["system", `You are the ${stage.name} agent in an AI-DLC (AI-Driven Development Life Cycle) run for a bank. AI drafts, humans approve. Output concise GitHub markdown under 350 words, starting with a "# ${stage.name}" heading. Use plain words. Do not invent statistics, regulations or test results.`],
            ["human", `Problem:\n${state.problem}\n\nEarlier artifacts:\n${context || "None yet."}\n\n${state.feedback ? `Reviewer feedback you must address:\n${state.feedback}\n\n` : ""}Task: ${stage.brief}`],
          ],
          (text) => write({ type: "token", text }),
        );
        return { artifacts: { [stage.id]: { content, source: "live" as const } } };
      } catch (e) {
        note = `${llmError(e)} Showing the prepared artifact for the built-in problem.`;
      }
    } else {
      await sleep(Number(process.env.REPLAY_DELAY_MS ?? 900)); // paces the demo
    }
    const content = await readFile(path.join(process.cwd(), "aidlc-docs", stage.doc), "utf8");
    return { artifacts: { [stage.id]: { content, source: "prepared" as const, note } } };
  };
}

function gateNode(gate: string, back: string, next: string) {
  return async () => {
    const answer = interrupt({ gate }) as { decision: "approve" | "revise"; feedback?: string };
    const approve = answer.decision === "approve";
    const feedback = approve ? "" : (answer.feedback ?? "");
    return new Command({
      goto: approve ? next : back,
      update: { feedback, audit: [{ gate, decision: answer.decision, feedback, at: new Date().toISOString() }] },
    });
  };
}

/** The key lives only in this closure, so it never reaches the checkpointer. */
export function buildPipeline(key: string | null, modelId?: string) {
  // Node names come from data, so the builder's name-tracking types are widened here.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graph = new StateGraph(State) as any;
  PHASES.forEach((phase, p) => {
    const stages = STAGES.filter((s) => s.phase === phase.id);
    const nextPhase = PHASES[p + 1];
    const next = nextPhase ? STAGES.find((s) => s.phase === nextPhase.id)!.id : END;
    // Rework restarts at Requirements for Inception, otherwise at the phase's first stage.
    const back = phase.id === "inception" ? "requirements" : stages[0].id;
    stages.forEach((s) => graph.addNode(s.id, stageNode(s, key, modelId)));
    graph.addNode(phase.gate, gateNode(phase.gate, back, next), { ends: [back, next] });
    stages.forEach((s, i) => graph.addEdge(s.id, stages[i + 1]?.id ?? phase.gate));
  });
  graph.addEdge(START, STAGES[0].id);
  return graph.compile({ checkpointer });
}
