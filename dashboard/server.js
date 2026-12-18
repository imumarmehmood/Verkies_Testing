// Verkies Dashboard
// Every "git push" first comes here as a request and waits.
// Approve: the push goes on to GitHub. Reject: the push is stopped.
//
// Start it with:   node server.js
// Then open:       http://localhost:3000

const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { execFile } = require("child_process");

// Read settings from dashboard/.env if it exists (that file is never sent to GitHub).
try {
  process.loadEnvFile(path.join(__dirname, ".env"));
} catch {
  // No .env file: the defaults below are used.
}

const PORT = Number(process.env.PORT) || 3000;
const DISCORD = process.env.DISCORD_WEBHOOK_URL || "";
const PASSWORD = process.env.DASHBOARD_PASSWORD || "";
const PROJECT = path.resolve(__dirname, ".."); // the folder above "dashboard"

// Discord bot settings: needed for Approve and Reject buttons in Discord
const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN || "";
const CHANNEL_ID = process.env.DISCORD_CHANNEL_ID || "";
const APPROVER_IDS = (process.env.DISCORD_APPROVER_IDS || "").split(",").map((s) => s.trim()).filter(Boolean);
const EMPTY_TREE = "4b825dc642cb6eb9a060e54bf8d69288fbee4904"; // git's name for "no files"

// ---------- Helpers ----------

// Runs a git command in the project folder and returns what it prints.
function git(args) {
  return new Promise((resolve, reject) => {
    execFile("git", args, { cwd: PROJECT, maxBuffer: 50 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) reject(new Error((stderr || error.message).trim()));
      else resolve(stdout);
    });
  });
}

// Posts a message in your Discord channel, if a webhook URL is set.
async function tellDiscord(text) {
  if (!DISCORD) return;
  try {
    await fetch(DISCORD, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "Verkies Dashboard", content: text.slice(0, 1900) }),
    });
  } catch (error) {
    console.error("Could not send the Discord message:", error.message);
  }
}

// Compares two passwords safely.
function passwordMatches(given) {
  const a = crypto.createHash("sha256").update(String(given || "")).digest();
  const b = crypto.createHash("sha256").update(PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
}

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

const isZero = (sha) => /^0+$/.test(sha);
const isSha = (sha) => /^[0-9a-f]{40,64}$/.test(sha || "");
const STATUS_NAMES = { A: "new", M: "changed", D: "deleted", R: "renamed", C: "copied", T: "changed" };

// ---------- Reading what a push contains ----------

// Lists the files changed between two commits, with the changed lines.
async function changedFiles(base, tip) {
  const parts = (await git(["diff", "--name-status", "-z", base, tip])).split("\0").filter(Boolean);
  const files = [];
  for (let i = 0; i < parts.length; i++) {
    const letter = parts[i][0];
    if (letter === "R" || letter === "C") i++; // skip the old name of a renamed file
    const file = parts[++i];
    const patch = await git(["diff", base, tip, "--", file]);
    files.push({ file, status: STATUS_NAMES[letter] || "changed", patch: patch.length > 200000 ? "(too big to show)" : patch });
  }
  return files;
}

async function describePush(refs) {
  const branches = [];
  const deletes = [];
  const commits = [];
  let files = [];

  for (const ref of refs) {
    const branch = String(ref.remoteRef || "").replace(/^refs\/heads\//, "");
    if (isZero(ref.localSha)) {
      deletes.push(branch);
      continue;
    }
    if (!isSha(ref.localSha)) throw httpError(400, "That does not look like a git commit.");
    branches.push(branch);

    // Commits in this push that GitHub does not have yet
    const shas = (await git(["rev-list", ref.localSha, "--not", "--remotes"])).split("\n").filter(Boolean);
    if (!shas.length) continue;

    for (const sha of shas) {
      const [short, author, subject] = (await git(["log", "-1", "--format=%h%x00%an%x00%s", sha])).trim().split("\0");
      commits.push({ sha: short, author, message: subject, branch });
    }

    // Everything those commits change, compared with the commit before the oldest one
    const oldest = shas[shas.length - 1];
    let base = EMPTY_TREE;
    try {
      base = (await git(["rev-parse", "--verify", "--quiet", oldest + "^"])).trim();
    } catch {
      // The oldest commit is the very first one in the project.
    }
    files = files.concat(await changedFiles(base, ref.localSha));
  }
  return { branches, deletes, commits, files };
}

// ---------- Push requests ----------

const requests = []; // newest first
let nextId = 1;
const HOOK_GONE_AFTER_MS = 20000; // the push window stopped waiting

function findRequest(id) {
  const request = requests.find((r) => r.id === Number(id));
  if (!request) throw httpError(404, "No push request with that number.");
  return request;
}

// If the person closed the PowerShell window or pressed Ctrl + C, the push is gone.
function expireAbandoned() {
  for (const r of requests) {
    if (r.status === "waiting" && Date.now() - r.lastSeen > HOOK_GONE_AFTER_MS) cancel(r);
  }
}

function cancel(request) {
  request.status = "cancelled";
  updateDiscord(request);
}

// Shows the new status on the push's Discord message (removes the buttons).
function updateDiscord(request) {
  if (bot) bot.update(request).catch((error) => console.error("Could not update the Discord message:", error.message));
}

function summary(r) {
  const what = r.commits.length
    ? `${r.commits.length} commit(s) to ${r.branches.join(", ")}: ${r.commits.map((c) => `"${c.message}"`).join(", ")}`
    : `delete branch ${r.deletes.join(", ")}`;
  return what;
}

async function createRequest(body) {
  const refs = Array.isArray(body.refs) ? body.refs.slice(0, 20) : [];
  const push = await describePush(refs);
  if (!push.commits.length && !push.deletes.length) {
    return { id: null, status: "approved" }; // nothing new to review (for example only tags)
  }
  const request = {
    id: nextId++,
    status: "waiting",
    created: new Date().toISOString(),
    lastSeen: Date.now(),
    reason: "",
    ...push,
  };
  requests.unshift(request);
  requests.length = Math.min(requests.length, 30);

  if (bot) {
    // Post it in Discord with Approve and Reject buttons
    try {
      request.discordMessageId = await bot.post(request);
    } catch (error) {
      console.error("Could not post the push in Discord:", error.message);
    }
  } else {
    await tellDiscord(`📤 Push #${request.id} is waiting for approval on the Verkies Dashboard: ${summary(request)}`);
  }
  return { id: request.id, status: request.status };
}

// source is "page" (the dashboard website) or "discord" (a button in Discord).
async function decide(id, action, body, source) {
  expireAbandoned();
  const request = findRequest(id);
  if (request.status !== "waiting") throw httpError(409, `This push is already ${request.status}.`);
  if (source === "page" && action === "approve" && PASSWORD && !passwordMatches(body.password)) {
    throw httpError(401, "Wrong password.");
  }

  request.status = action === "approve" ? "approved" : "rejected";
  request.reason = action === "reject" ? String(body.reason || "").trim().slice(0, 300) : "";
  request.decidedBy = source === "discord" ? body.by : "the dashboard page";
  request.decided = new Date().toISOString();

  if (bot) {
    // A click in Discord updates its own message; a click on the page updates it here.
    if (source === "page") updateDiscord(request);
  } else if (action === "approve") {
    await tellDiscord(`✅ Push #${request.id} approved on the Verkies Dashboard. Sending to GitHub: ${summary(request)}`);
  } else {
    await tellDiscord(`❌ Push #${request.id} rejected on the Verkies Dashboard: ${summary(request)}${request.reason ? `\nReason: ${request.reason}` : ""}`);
  }
  return request;
}

// ---------- Discord bot (optional) ----------

let bot = null;
if (BOT_TOKEN && CHANNEL_ID) {
  const { startDiscordBot } = require("./discord-bot");
  bot = startDiscordBot({
    token: BOT_TOKEN,
    channelId: CHANNEL_ID,
    approverIds: APPROVER_IDS,
    onDecision: (id, action, body) => decide(id, action, body, "discord"),
  });
}
setInterval(expireAbandoned, 5000);

// ---------- The web server ----------

const PAGE = path.join(__dirname, "public", "index.html");
const ALLOWED_ORIGINS = [`http://localhost:${PORT}`, `http://127.0.0.1:${PORT}`];

function sendJson(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 20000) reject(httpError(413, "Too much data"));
    });
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(httpError(400, "Bad JSON"));
      }
    });
  });
}

async function projectName() {
  try {
    const url = (await git(["remote", "get-url", "origin"])).trim();
    return url.replace(/\.git$/, "").split(/[/:]/).slice(-2).join("/");
  } catch {
    return path.basename(PROJECT);
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const p = url.pathname;
  let m;
  try {
    // ----- The page -----
    if (req.method === "GET" && p === "/") {
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
      return res.end(fs.readFileSync(PAGE));
    }

    // ----- Used by the push hook (.githooks/pre-push.js) -----
    // The X-Verkies-Hook header means websites in your browser cannot send these.
    if (req.method === "POST" && (p === "/api/push" || /^\/api\/push\/\d+\/cancel$/.test(p))) {
      if (req.headers["x-verkies-hook"] !== "1" || req.headers.origin) return sendJson(res, 403, { error: "Only git push can do this." });
      if (p === "/api/push") return sendJson(res, 200, await createRequest(await readBody(req)));
      const request = findRequest(p.split("/")[3]);
      if (request.status === "waiting") cancel(request);
      return sendJson(res, 200, { ok: true });
    }
    if (req.method === "GET" && (m = p.match(/^\/api\/push\/(\d+)$/))) {
      const request = findRequest(m[1]);
      request.lastSeen = Date.now();
      return sendJson(res, 200, { status: request.status, reason: request.reason });
    }

    // ----- Used by the dashboard page -----
    if (req.method === "GET" && p === "/api/info") {
      return sendJson(res, 200, { repo: await projectName(), passwordRequired: Boolean(PASSWORD), discord: Boolean(DISCORD) });
    }
    if (req.method === "GET" && p === "/api/requests") {
      expireAbandoned();
      return sendJson(res, 200, requests.map(({ lastSeen, discordMessageId, ...rest }) => rest));
    }
    if (req.method === "POST" && (m = p.match(/^\/api\/requests\/(\d+)\/(approve|reject)$/))) {
      // Only this dashboard page may press the buttons, not other websites.
      if (!ALLOWED_ORIGINS.includes(req.headers.origin)) return sendJson(res, 403, { error: "Not allowed from this page." });
      await decide(m[1], m[2], await readBody(req), "page");
      return sendJson(res, 200, { ok: true });
    }

    sendJson(res, 404, { error: "Not found" });
  } catch (error) {
    console.error(error.message);
    sendJson(res, error.status || 500, { error: error.message });
  }
});

// 127.0.0.1 means only this computer can open the dashboard.
server.listen(PORT, "127.0.0.1", () => {
  console.log(`Verkies Dashboard is running for ${PROJECT}`);
  console.log(`Open http://localhost:${PORT} in your browser. Press Ctrl + C to stop.`);
  if (bot) console.log("Connecting the Discord bot...");
  else if (!DISCORD) console.log("(No Discord settings in dashboard/.env, so no Discord messages.)");
  else console.log("(No DISCORD_BOT_TOKEN in dashboard/.env, so Discord gets messages but no Approve buttons.)");
  if (!PASSWORD) console.log("(No DASHBOARD_PASSWORD in dashboard/.env, so Approve needs no password.)");
});
