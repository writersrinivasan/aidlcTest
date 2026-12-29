/** Synthetic data. No real customers, accounts or banks. */
export type Account = {
  id: string; name: string; ageDays: number; dormantReactivated: boolean; sharedDevices: number; typicalCredit: number;
  distinctSenders24h: number; passThrough: number; hopsToKnownMule: number | null; path: string[];
};
export type Payment = { id: string; title: string; story: string; amount: number; newPayee: boolean; payee: string };

export const ACCOUNTS: Record<string, Account> = {
  "ACC-1001": { id: "ACC-1001", name: "K. Property Rentals", ageDays: 2140, dormantReactivated: false, sharedDevices: 1, typicalCredit: 28000, distinctSenders24h: 2, passThrough: 0.12, hopsToKnownMule: null, path: [] },
  "ACC-7734": { id: "ACC-7734", name: "Holding A/C 7734", ageDays: 11, dormantReactivated: false, sharedDevices: 5, typicalCredit: 9000, distinctSenders24h: 14, passThrough: 0.94, hopsToKnownMule: 1, path: ["ACC-7734", "ACC-9002 (confirmed mule)"] },
  "ACC-4420": { id: "ACC-4420", name: "R. Student", ageDays: 25, dormantReactivated: false, sharedDevices: 1, typicalCredit: 6000, distinctSenders24h: 3, passThrough: 0.35, hopsToKnownMule: 2, path: ["ACC-4420", "ACC-5518", "ACC-9002 (confirmed mule)"] },
};

export const PAYMENTS: Payment[] = [
  { id: "rent", title: "Monthly rent", story: "A tenant pays the landlord they have paid for two years.", amount: 28000, newPayee: false, payee: "ACC-1001" },
  { id: "safe", title: "“Move it to a safe account”", story: "A caller posing as bank staff tells a retiree to move their savings.", amount: 185000, newPayee: true, payee: "ACC-7734" },
  { id: "gig", title: "First freelance payment", story: "A client pays a student who opened an account last month.", amount: 12000, newPayee: true, payee: "ACC-4420" },
];
