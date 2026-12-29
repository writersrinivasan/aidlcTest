import type { Account, Payment } from "./bank";

export type Signal = { label: string; points: number };
export type Decision = "release" | "step_up" | "hold";
export const TRACE_AT = 30;
export const STEP_UP_AT = 40;
export const HOLD_AT = 70;

type Profile = Pick<Account, "ageDays" | "dormantReactivated" | "sharedDevices" | "typicalCredit">;
type Velocity = Pick<Account, "distinctSenders24h" | "passThrough">;
type Trace = Pick<Account, "hopsToKnownMule">;

export function scorePayment(payment: Pick<Payment, "amount" | "newPayee">, profile: Profile, velocity: Velocity, trace?: Trace | null) {
  const signals: Signal[] = [];
  const add = (hit: boolean, points: number, label: string) => hit && signals.push({ label, points });
  add(payment.newPayee, 10, "First payment to this account");
  add(payment.amount > profile.typicalCredit * 5, 10, "Amount is over 5× its usual credit");
  add(profile.ageDays < 30, 20, `Account opened ${profile.ageDays} days ago`);
  add(profile.dormantReactivated, 15, "Dormant account recently reactivated");
  add(profile.sharedDevices >= 3, 15, `Device shared by ${profile.sharedDevices} accounts`);
  add(velocity.distinctSenders24h >= 8, 20, `${velocity.distinctSenders24h} different senders in 24 hours`);
  add(velocity.passThrough >= 0.8, 20, `${Math.round(velocity.passThrough * 100)}% of money moves straight out`);
  add(trace?.hopsToKnownMule === 1, 25, "Sends directly to a confirmed mule");
  add(trace?.hopsToKnownMule === 2, 15, "Two steps from a confirmed mule");
  return { score: Math.min(100, signals.reduce((n, s) => n + s.points, 0)), signals };
}

export function decide(score: number): Decision {
  return score >= HOLD_AT ? "hold" : score >= STEP_UP_AT ? "step_up" : "release";
}
