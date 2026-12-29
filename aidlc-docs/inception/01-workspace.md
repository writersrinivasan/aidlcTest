# Workspace detection

**Result: new build (greenfield) that sits beside existing bank systems.** No reverse engineering is needed.

| Existing system | What MuleShield needs from it |
|---|---|
| Payment switch | A call before the money leaves, and a way to act on the answer |
| Core banking | Account age and usual credit size |
| Fraud case tool | A place for analysts to confirm or release a hold |

**Main unknowns**

- How long the payment switch can wait for an answer
- Who owns the list of confirmed mule accounts
- Which customer messages Legal has already approved
