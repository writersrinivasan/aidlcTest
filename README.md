# MuleShield: AI-DLC in action

A Next.js and LangGraph demo that takes one banking problem, mule accounts in instant payments, through the AI-Driven Development Life Cycle.

```bash
npm install
npm run build && npm start   # http://localhost:3000
npm test
```

It works without an API key. Add your own Groq key in the app to have the stages and explanations written live.

| Tab | Shows |
|---|---|
| Problem | How mule money moves and where MuleShield steps in |
| Pipeline | 13 AI-DLC stages as a LangGraph run, with three human approval gates |
| Architecture | The AI layers, including RAG and MCP |
| Agent | The fraud agent working through three payments |
| Compare | AI-DLC against AI SDLC, and a tool to choose between them |

Process documents are in `aidlc-docs/`.

**Limits:** all bank data is synthetic, the risk points are illustrative, and pipeline runs are kept in memory, so they end when the server restarts and need a single long-running server.
