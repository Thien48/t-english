// Evidence for G3 (T01-T03): a real MCP client starts the study server over stdio, then makes one good call, one bad call and one refused write.
// Run from the repository root: node FE/scripts/study-mcp-demo.mjs   No model is called. The token is a made-up value used to look for leaks.
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const fakeToken = "demo-token-not-real-7f3a91";
const dataDir = mkdtempSync(path.join(os.tmpdir(), "study-mcp-demo-"));
const trace = [];
const log = (label, value) => { const line = `${label} ${JSON.stringify(value)}`; trace.push(line); console.log(line); };

const transport = new StdioClientTransport({
  command: process.execPath, args: [fileURLToPath(new URL("study-mcp.mjs", import.meta.url))], stderr: "pipe",
  env: { PATH: process.env.PATH ?? "", STUDY_MCP_ALLOW_WRITE: "0", STUDY_MCP_DATA_DIR: dataDir, DEMO_API_TOKEN: fakeToken },
});
transport.stderr?.on("data", data => trace.push(`server stderr: ${data}`));
const client = new Client({ name: "g3-demo", version: "1.0.0" });
let failed = false;
const check = (label, ok) => { console.log(`${ok ? "PASS" : "FAIL"} ${label}`); failed ||= !ok; };
try {
  await client.connect(transport);
  log("connected", { server: client.getServerVersion(), capabilities: client.getServerCapabilities() });
  log("tools/list", (await client.listTools()).tools.map(tool => tool.name));
  const call = async (name, args) => {
    log("-> tools/call", { name, arguments: args });
    const result = await client.callTool({ name, arguments: args });
    log("<- result", { isError: result.isError ?? false, text: result.content[0].text.slice(0, 400) });
    return result;
  };
  const good = await call("find_word", { query: "improve", limit: 1 });
  const badInput = await call("find_word", { query: "improve", limit: 99 });
  const badSymbol = await call("get_ipa_sound", { symbol: "/x/" });
  const refused = await call("save_word", { word: "improve", idempotency_key: "g3-demo-0001" });
  const selfGrant = await call("save_word", { word: "improve", idempotency_key: "g3-demo-0002", allowWrite: true });
  check("a valid call succeeds", !good.isError);
  check("input outside the schema is an is_error result with a reason", badInput.isError === true && badInput.content[0].text.length > 10);
  check("an unknown symbol is an is_error result with a reason", badSymbol.isError === true);
  check("writing is refused by the server", refused.isError === true);
  check("an argument cannot switch writing on", selfGrant.isError === true);
  check("nothing was written", readdirSync(dataDir).length === 0);
} finally {
  await client.close();
  rmSync(dataDir, { recursive: true, force: true });
}
check("the token does not appear in calls, results or server logs", !trace.join("\n").includes(fakeToken));
process.exitCode = failed ? 1 : 0;
