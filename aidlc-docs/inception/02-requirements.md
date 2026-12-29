# Requirements

**Intent:** judge the receiving account before the money leaves, explain why, and keep a person in charge of every hold.

| ID | Functional requirement |
|---|---|
| FR-1 | Score the receiving account for every instant payment |
| FR-2 | Return one of three outcomes: release, step-up or hold |
| FR-3 | Trace onward links when the first look is suspicious |
| FR-4 | Explain each outcome and cite the policy used |
| FR-5 | Send every hold to a fraud analyst for the final decision |

| ID | Non-functional requirement | Proposed target |
|---|---|---|
| NFR-1 | Scoring time, without the explanation | Under 300 ms at the 99th percentile |
| NFR-2 | Same input gives the same score | 100% of replays |
| NFR-3 | Evidence kept for each outcome | Signals, score, policies, decision-maker |
| NFR-4 | Scoring works if the language model is down | No effect on outcomes |

**Questions for the humans**

1. If scoring times out, should the payment go through or wait?
2. What share of honest payments may be asked for a step-up check?
