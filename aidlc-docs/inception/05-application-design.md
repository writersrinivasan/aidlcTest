# Application design

| Component | Responsibility | Contract |
|---|---|---|
| Orchestrator (LangGraph) | Runs steps in order and branches on risk | Payment in, outcome out |
| Bank tools (MCP server) | Profile, velocity and fund trace | Three typed tools |
| Rules engine | Score and outcome | Pure function, no network |
| Policy retriever (RAG) | Finds the policy that applies | Query in, top 3 passages out |
| Explainer (Groq) | Writes the reason in plain words | Facts and passages in, text out |

**Flow**

`Payment → gather → rules → (trace if score ≥ 30 → rules) → retrieve → explain`

**Key choice:** the rules engine has no link to the model. Losing the model costs an explanation, never an outcome.
