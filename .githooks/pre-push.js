// Runs on every "git push" (started by the pre-push file next to this one).
// 1. Sends the push to the Verkies Dashboard as a request.
// 2. Waits while you approve or reject it on the dashboard.
// 3. Approved: the push goes on to GitHub. Rejected: the push is stopped.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
try {
  process.loadEnvFile(path.join(ROOT, "dashboard", ".env"));
} catch {
  // No settings file: use the default port.
}

const PORT = Number(process.env.PORT) || 3000;
const SERVER = `http://127.0.0.1:${PORT}`;
const HEADERS = { "Content-Type": "application/json", "X-Verkies-Hook": "1" };
const GIVE_UP_AFTER_MINUTES = 30;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const say = (text) => console.error(text);

// Git tells us what is being pushed, one line per branch:
// <local ref> <local commit> <remote ref> <remote commit>
const refs = fs.readFileSync(0, "utf8").split("\n").filter(Boolean).map((line) => {
  const [localRef, localSha, remoteRef, remoteSha] = line.trim().split(" ");
  return { localRef, localSha, remoteRef, remoteSha };
});

async function main() {
  if (refs.length === 0) return 0;

  // 1. Send the request
  let request;
  try {
    const res = await fetch(SERVER + "/api/push", {
      method: "POST",
      headers: HEADERS,
      body: JSON.stringify({ remote: process.argv[2], refs }),
    });
    request = await res.json();
    if (!res.ok) throw new Error(request.error);
  } catch (error) {
    say("");
    say("✋ Push stopped: could not reach the Verkies Dashboard.");
    say("   Start it first:  cd dashboard   then   node server.js");
    say("   Then run git push again.");
    if (error.message && !/fetch failed/i.test(error.message)) say("   Details: " + error.message);
    say("");
    return 1;
  }

  if (request.status === "approved") return 0; // nothing that needs a decision

  say("");
  say(`⏳ Push #${request.id} is waiting for approval on the Verkies Dashboard:`);
  say(`   http://localhost:${PORT}`);
  say("   (Press Ctrl + C here to cancel the push.)");

  process.on("SIGINT", async () => {
    try {
      await fetch(`${SERVER}/api/push/${request.id}/cancel`, { method: "POST", headers: HEADERS });
    } catch {}
    say("\nPush cancelled. Nothing was sent to GitHub.");
    process.exit(1);
  });

  // 2. Wait for the decision
  const giveUp = Date.now() + GIVE_UP_AFTER_MINUTES * 60 * 1000;
  while (Date.now() < giveUp) {
    await sleep(2000);
    let answer;
    try {
      answer = await (await fetch(`${SERVER}/api/push/${request.id}`)).json();
    } catch {
      say("\n✋ Lost contact with the Verkies Dashboard. Push cancelled, nothing was sent to GitHub.\n");
      return 1;
    }
    // 3. Act on the decision
    if (answer.status === "approved") {
      say("✅ Approved! Sending to GitHub...\n");
      return 0;
    }
    if (answer.status === "rejected") {
      say(`\n❌ Rejected on the Verkies Dashboard${answer.reason ? ": " + answer.reason : ""}`);
      say("   Nothing was sent to GitHub. Your commits are still on your computer.\n");
      return 1;
    }
    if (answer.status !== "waiting") {
      say("\nPush cancelled. Nothing was sent to GitHub.\n");
      return 1;
    }
  }
  say(`\nNo decision after ${GIVE_UP_AFTER_MINUTES} minutes. Push cancelled.\n`);
  return 1;
}

main().then((code) => process.exit(code));
