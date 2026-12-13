import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function readEnvFile(name) {
  const path = join(root, name);
  if (!existsSync(path)) return {};
  const values = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, "$2");
  }
  return values;
}

const fileEnv = { ...readEnvFile(".env"), ...readEnvFile(".env.local") };
const env = (name) => process.env[name] || fileEnv[name] || "";
const key = env("OPENAI_API_KEY");

if (!key) {
  console.error("OPENAI_API_KEY is not set. Put it in .env.local or export it, then run npm run models again.");
  process.exit(1);
}

const response = await fetch("https://api.openai.com/v1/models", { headers: { Authorization: `Bearer ${key}` } });
const body = await response.json().catch(() => ({}));

if (!response.ok) {
  const reason = response.status === 401 ? "the key was rejected (401). Check OPENAI_API_KEY." : `${response.status} ${body.error?.message ?? ""}`;
  console.error(`OpenAI said no: ${reason}`);
  process.exit(1);
}

const available = new Set(body.data.map((model) => model.id));
console.log(`Your key can call ${available.size} models:\n`);
for (const id of [...available].sort()) console.log(`  ${id}`);

const defaults = JSON.parse(readFileSync(join(root, "lib/models.json"), "utf8"));
console.log("\nRulette settings:\n");
let missing = 0;
for (const [name, fallback] of Object.entries(defaults)) {
  const configured = env(name);
  const model = configured || fallback;
  const ok = available.has(model);
  if (!ok) missing += 1;
  console.log(`  ${ok ? "OK     " : "MISSING"}  ${name.padEnd(20)} ${model}${configured ? "" : "  (default)"}`);
}
console.log(missing ? `\n${missing} model(s) are not available to this key. Set the TM_*_MODEL variables to models from the list above.` : "\nEvery model Rulette uses is available.");
process.exit(missing ? 1 : 0);
