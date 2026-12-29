# NFR design

| Requirement | Pattern | How to verify |
|---|---|---|
| NFR-1 Speed | Tools called in parallel, trace only when needed, explanation streamed last | Load test on bank infrastructure |
| NFR-2 Same score | Rules are a pure function | Replay test on stored signals |
| NFR-3 Evidence | Structured event for each step | Audit sample |
| NFR-4 Model outage | Rule-based explanation takes over | Run with no API key |

**Security**

- The Groq key is sent per request and kept out of logs and saved state.
- The model gets no write access to any bank system.
- Text from users is treated as data, not instructions.
