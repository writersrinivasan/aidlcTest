import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { Command } from "@langchain/langgraph";
import { buildAgent } from "./agent";
import { ACCOUNTS, PAYMENTS } from "./bank";
import { buildPipeline } from "./pipeline";
import { retrieve } from "./rag";
import { decide, scorePayment } from "./risk";
import { DEFAULT_PROBLEM, STAGES } from "./stages";

const expected = { rent: ["release", 0], safe: ["hold", 100], gig: ["step_up", 45] } as const;

for (const p of PAYMENTS) {
  test(`agent: ${p.id} ends as ${expected[p.id as keyof typeof expected][0]}`, async () => {
    const out = await buildAgent(null).invoke({ payment: p });
    const [decision, score] = expected[p.id as keyof typeof expected];
    assert.equal(out.decision, decision);
    assert.equal(out.score, score);
    assert.equal(!!out.trace, p.id !== "rent", "trace runs only when the first look is suspicious");
    assert.equal(out.passages.length, 3);
  });
}

test("rules: threshold boundaries", () => {
  assert.deepEqual([39, 40, 69, 70].map(decide), ["release", "step_up", "step_up", "hold"]);
});

test("rules: account age alone never adds friction", () => {
  const a = { ...ACCOUNTS["ACC-1001"], ageDays: 3 };
  assert.equal(decide(scorePayment({ amount: 100, newPayee: true }, a, a, a).score), "release");
});

test("rag: finds the right passage, and nothing for unrelated text", () => {
  assert.equal(retrieve("What is a bolt?")[0].id, "DLC-02");
  assert.equal(retrieve("How does AI-DLC compare with AI SDLC?")[0].id, "DLC-03");
  assert.equal(retrieve("zebra pancakes").length, 0);
});

test("pipeline: pauses at every gate, loops on rework, then completes; key is not checkpointed", async () => {
  const secret = "gsk_should_never_be_saved";
  const config = { configurable: { thread_id: randomUUID() }, recursionLimit: 60 };
  const graph = buildPipeline(null);
  const at = async () => (await graph.getState(config)).next[0];
  await graph.invoke({ problem: DEFAULT_PROBLEM }, config);
  assert.equal(await at(), "gate_inception");
  await graph.invoke(new Command({ resume: { decision: "revise", feedback: "Add latency target" } }), config);
  assert.equal(await at(), "gate_inception");
  await graph.invoke(new Command({ resume: { decision: "approve" } }), config);
  assert.equal(await at(), "gate_construction");
  await graph.invoke(new Command({ resume: { decision: "approve" } }), config);
  assert.equal(await at(), "gate_operations");
  // Resume with a key-bearing graph: approving the last gate makes no model call.
  const out = await buildPipeline(secret).invoke(new Command({ resume: { decision: "approve" } }), config);
  assert.equal(Object.keys(out.artifacts).length, STAGES.length);
  assert.deepEqual(out.audit.map((a: { decision: string }) => a.decision), ["revise", "approve", "approve", "approve"]);
  for await (const snap of graph.getStateHistory(config)) assert.ok(!JSON.stringify(snap).includes(secret));
});
