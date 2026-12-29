# Functional design

| Signal | Points |
|---|---|
| Sends directly to a confirmed mule | 25 |
| Account opened under 30 days ago | 20 |
| 8 or more different senders in 24 hours | 20 |
| 80% or more of the money moves straight out | 20 |
| Two steps from a confirmed mule | 15 |
| Device shared by 3 or more accounts | 15 |
| Dormant account recently reactivated | 15 |
| First payment to this account | 10 |
| Amount is over 5× its usual credit | 10 |

| Score | Outcome |
|---|---|
| 0–39 | Release |
| 40–69 | Step-up check |
| 70–100 | Hold, then analyst decides |

**Edge cases**

- A new account on its own scores at most 30 with a first payment, so it is released.
- Scores are capped at 100.
- The fund trace runs only when the first score is 30 or more.

*Points are illustrative. A bank must calibrate them on its own data.*
