import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { ACCOUNTS } from "./bank";

function createServer() {
  const server = new McpServer({ name: "bank-tools", version: "1.0.0" });
  const inputSchema = { accountId: z.string() };
  const tool = (name: string, description: string, pick: (a: (typeof ACCOUNTS)[string]) => object) =>
    server.registerTool(name, { description, inputSchema }, async ({ accountId }) => {
      const account = ACCOUNTS[accountId];
      if (!account) return { isError: true, content: [{ type: "text" as const, text: "Unknown account" }] };
      return { content: [{ type: "text" as const, text: JSON.stringify(pick(account)) }] };
    });
  tool("get_account_profile", "Age, device and usual credit size of an account", ({ ageDays, dormantReactivated, sharedDevices, typicalCredit }) => ({ ageDays, dormantReactivated, sharedDevices, typicalCredit }));
  tool("get_velocity", "Senders and pass-through ratio over 24 hours", ({ distinctSenders24h, passThrough }) => ({ distinctSenders24h, passThrough }));
  tool("trace_funds", "Shortest path from an account to a confirmed mule", ({ hopsToKnownMule, path }) => ({ hopsToKnownMule, path }));
  return server;
}

/** Real MCP client and server, joined in memory so the demo needs no second process. */
export async function withBankTools<T>(run: (call: <R>(name: string, accountId: string) => Promise<R>) => Promise<T>) {
  const [a, b] = InMemoryTransport.createLinkedPair();
  const server = createServer();
  const client = new Client({ name: "muleshield-agent", version: "1.0.0" });
  await Promise.all([server.connect(a), client.connect(b)]);
  try {
    return await run(async <R,>(name: string, accountId: string) => {
      const res = await client.callTool({ name, arguments: { accountId } });
      const text = (res.content as { text: string }[])[0]?.text ?? "";
      if (res.isError) throw new Error(text);
      return JSON.parse(text) as R;
    });
  } finally {
    await client.close();
  }
}
