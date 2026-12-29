# Infrastructure design

| Part | This demo | Production proposal | If it fails |
|---|---|---|---|
| App and API | One Next.js server | Containers in two zones | Traffic moves to the other zone |
| Workflow state | In memory | Postgres checkpointer | Resume from the last checkpoint |
| Bank tools | In-process MCP server | MCP service in the private network | Follow the agreed timeout policy |
| Policy search | Keyword search in memory | Hybrid keyword and vector index | Show the outcome without citations |
| Model | Groq, user's own key | Approved provider behind a gateway | Rule-based explanation |

**Before production:** confirm data residency, mask customer data before any model call, and load test the payment path.
