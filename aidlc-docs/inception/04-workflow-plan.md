# Workflow plan

| Stage | Run? | Reason |
|---|---|---|
| Reverse engineering | Skip | New build |
| Application design | Run | New components and contracts |
| Units of work | Run | Parts can be built in parallel |
| Functional design | Run | Thresholds need exact rules |
| NFR design | Run | Speed and audit are central |
| Infrastructure design | Run | Sits in the payment path |
| Code, build and test | Always | |

**Top risks**

1. **Too much friction for honest customers.** Start in shadow mode and measure before acting.
2. **The model invents a reason.** Fixed rules decide. The model only explains, from cited sources.
3. **Added delay in the payment path.** Produce the explanation after the outcome, never before it.
