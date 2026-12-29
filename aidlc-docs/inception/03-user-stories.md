# User stories

**US-1. Customer being tricked** (FR-1, FR-2)
As a customer, I want a specific warning before I pay a suspicious account, so I can stop in time.
- *Given* a score of 40 to 69, *when* I pay, *then* I see a warning and must confirm the purpose.

**US-2. Honest customer** (FR-2)
As a tenant paying rent, I want no delay on a payment I make every month.
- *Given* an old, regularly paid account, *when* I pay, *then* it is released with no extra step.

**US-3. Fraud analyst** (FR-3, FR-4, FR-5)
As an analyst, I want the reasons in one view, so I can decide quickly and defend it.
- *Given* a score of 70 or more, *when* a case opens, *then* I see the signals, links and policies.

**US-4. Auditor** (FR-4)
As an auditor, I want to replay a past decision and get the same score.
- *Given* the stored signals, *when* I replay them, *then* the score matches.
