// Asks for the dashboard settings one by one and saves them in dashboard/.env
// Run it with:   node setup.js

const fs = require("fs");
const path = require("path");
const readline = require("readline");

const FILE = path.join(__dirname, ".env");

// Read what is already saved, so you can press Enter to keep it.
const saved = {};
try {
  for (const line of fs.readFileSync(FILE, "utf8").split(/\r?\n/)) {
    const match = line.match(/^([A-Z_]+)=(.*)$/);
    if (match) saved[match[1]] = match[2].trim();
  }
} catch {
  // No .env yet.
}

const QUESTIONS = [
  { key: "DISCORD_BOT_TOKEN", ask: "Paste the bot token (Developer Portal -> Bot -> Reset Token)", secret: true },
  { key: "DISCORD_CHANNEL_ID", ask: "Discord channel ID", fallback: "1583114583021985964" },
  { key: "DISCORD_APPROVER_IDS", ask: "Your Discord User ID (several? separate with commas)" },
  { key: "DASHBOARD_PASSWORD", ask: "Choose a password for the dashboard page", secret: true },
];

async function main() {
  const rl = readline.createInterface({ input: process.stdin });
  const answers = rl[Symbol.asyncIterator](); // one typed line at a time
  console.log("\nVerkies Dashboard setup. Paste with a right-click, then press Enter.\n");

  const values = { ...saved };
  for (const q of QUESTIONS) {
    const current = values[q.key] || q.fallback || "";
    const hint = current ? (q.secret ? " [already set, Enter keeps it]" : ` [${current}]`) : "";
    process.stdout.write(`${q.ask}${hint}: `);
    const next = await answers.next();
    const answer = String(next.value || "").trim().replace(/^["']|["']$/g, "");
    values[q.key] = answer || current;
  }
  rl.close();

  const lines = [
    "# Verkies Dashboard settings. Never send this file to GitHub.",
    ...QUESTIONS.map((q) => `${q.key}=${values[q.key] || ""}`),
    `DISCORD_WEBHOOK_URL=${values.DISCORD_WEBHOOK_URL || ""}`,
  ];
  if (values.PORT) lines.push(`PORT=${values.PORT}`);
  fs.writeFileSync(FILE, lines.join("\n") + "\n");

  console.log("\n✅ Saved in dashboard/.env");
  for (const q of QUESTIONS) console.log(`   ${q.key}: ${values[q.key] ? "set" : "EMPTY"}`);
  console.log("\nNow start the dashboard:  node server.js\n");
}

main();
