# Code generation

- [x] U1: three MCP tools over synthetic accounts, `lib/mcp.ts`
- [x] U2: rules engine, `lib/risk.ts`
- [x] U3: retriever and agent graph, `lib/rag.ts` and `lib/agent.ts`
- [x] U4: console and visual pipeline, `components/`

**Core rule**

```ts
export function decide(score: number): Decision {
  return score >= HOLD_AT ? "hold"
       : score >= STEP_UP_AT ? "step_up"
       : "release";
}
```

**Agent branch**

```ts
.addConditionalEdges("rules", (s) =>
  !s.trace && s.score >= TRACE_AT ? "trace_step" : "retrieve")
```
