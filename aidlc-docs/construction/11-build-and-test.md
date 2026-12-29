# Build and test

Run with `npm test`. No API key is needed.

| Test | Covers | Expected |
|---|---|---|
| Monthly rent | US-2 | Score 0, released, no trace |
| “Safe account” scam | US-1, US-3 | Score 100, held |
| First freelance payment | US-1 | Score 45, step-up check |
| Threshold boundaries | US-4 | 39 releases, 40 and 69 step up, 70 holds |
| New account alone | US-2 | Released |
| Policy search | US-3 | Right passage, nothing for unrelated text |
| Pipeline gates | Process | Pauses at each gate, repeats on rework |
| API key safety | Security | Key absent from saved state |

**Not covered yet:** load, accuracy on real payments, and quality of the model's wording.
