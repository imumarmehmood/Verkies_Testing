// Discord bot for the Verkies Dashboard.
// Posts every waiting push in your Discord channel with Approve and Reject
// buttons, and listens for clicks on those buttons.
//
// A webhook can only SEND messages. To RECEIVE button clicks we need a bot,
// which keeps a live connection (a "gateway" WebSocket) open to Discord.

const API = process.env.DISCORD_API || "https://discord.com/api/v10";
const RECONNECT_SECONDS = 5;

const ICONS = { waiting: "📤", approved: "✅", rejected: "❌", cancelled: "⏹️" };
const WORDS = { waiting: "waiting for approval", approved: "approved", rejected: "rejected", cancelled: "cancelled" };

// Stops commit messages from breaking the message layout.
const clean = (text) => String(text || "").replace(/`/g, "'").replace(/\s+/g, " ").slice(0, 120);

// Builds the Discord message for one push.
function render(request) {
  const where = (request.branches.length ? request.branches : request.deletes).join(", ");
  const lines = [`${ICONS[request.status]} **Push #${request.id}** to \`${where}\` is **${WORDS[request.status]}**`];

  if (request.decidedBy) lines[0] += ` by ${clean(request.decidedBy)}`;
  if (request.reason) lines.push(`Reason: ${clean(request.reason)}`);
  if (request.deletes.length) lines.push(`⚠️ Deletes branch ${request.deletes.join(", ")} on GitHub`);
  for (const c of request.commits.slice(0, 10)) lines.push(`• \`${c.sha}\` ${clean(c.message)} — ${clean(c.author)}`);
  if (request.commits.length > 10) lines.push(`…and ${request.commits.length - 10} more commits`);

  // The changed lines, only while the push is waiting
  if (request.status === "waiting" && request.files.length) {
    const head = lines.join("\n");
    const budget = 1900 - head.length - 40;
    let diff = "";
    for (const f of request.files) {
      const body = f.patch.split("\n").filter((l) => !/^(diff |index |\+\+\+|---)/.test(l)).join("\n");
      diff += `${f.file} (${f.status})\n${body}\n`;
    }
    diff = diff.replace(/```/g, "'''").trimEnd();
    if (diff.length > budget) diff = diff.slice(0, Math.max(0, budget - 40)) + "\n… more on the dashboard";
    lines.push("```diff\n" + diff + "\n```");
  }

  const message = { content: lines.join("\n").slice(0, 2000), allowed_mentions: { parse: [] }, components: [] };
  if (request.status === "waiting") {
    message.components = [{
      type: 1, // a row of buttons
      components: [
        { type: 2, style: 3, label: "Approve", emoji: { name: "✅" }, custom_id: `approve:${request.id}` },
        { type: 2, style: 4, label: "Reject", emoji: { name: "✖️" }, custom_id: `reject:${request.id}` },
      ],
    }];
  }
  return message;
}

// Finds the text someone typed in the "reason" box of the reject form.
function findReason(components) {
  for (const c of components || []) {
    if (c.custom_id === "reason" && typeof c.value === "string") return c.value;
    const inner = findReason(c.components || (c.component ? [c.component] : []));
    if (inner) return inner;
  }
  return "";
}

function startDiscordBot({ token, channelId, approverIds, onDecision }) {
  const headers = {
    Authorization: `Bot ${token}`,
    "Content-Type": "application/json",
    "User-Agent": "DiscordBot (verkies-dashboard, 1.0)",
  };

  async function rest(method, url, body) {
    const res = await fetch(API + url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    const text = await res.text();
    if (!res.ok) throw new Error(`Discord answered ${res.status}: ${text.slice(0, 200)}`);
    return text ? JSON.parse(text) : null;
  }

  // ---------- The live connection ----------

  let socket = null;
  let heartbeat = null;
  let sequence = null;

  function send(op, d) {
    if (socket && socket.readyState === 1) socket.send(JSON.stringify({ op, d }));
  }

  async function connect() {
    try {
      const { url } = await rest("GET", "/gateway/bot");
      socket = new WebSocket(`${url}/?v=10&encoding=json`);
    } catch (error) {
      console.error("Discord bot could not connect:", error.message);
      if (/401/.test(error.message)) return console.error("The bot token is wrong. Check DISCORD_BOT_TOKEN in dashboard/.env");
      return setTimeout(connect, RECONNECT_SECONDS * 1000);
    }
    socket.onmessage = (event) => handle(JSON.parse(event.data));
    socket.onerror = () => {};
    socket.onclose = (event) => {
      clearInterval(heartbeat);
      if (event.code === 4004) return console.error("The bot token is wrong. Check DISCORD_BOT_TOKEN in dashboard/.env");
      setTimeout(connect, RECONNECT_SECONDS * 1000);
    };
  }

  function handle(message) {
    if (message.s != null) sequence = message.s;
    if (message.op === 10) {
      // Hello: Discord says how often to send a heartbeat ("I'm still here")
      clearInterval(heartbeat);
      heartbeat = setInterval(() => send(1, sequence), message.d.heartbeat_interval);
      send(2, { token, intents: 1, properties: { os: process.platform, browser: "verkies-dashboard", device: "verkies-dashboard" } });
    } else if (message.op === 1) {
      send(1, sequence);
    } else if (message.op === 7 || message.op === 9) {
      socket.close(4000); // Discord asked us to reconnect
    } else if (message.op === 0 && message.t === "READY") {
      console.log(`Discord bot is online as ${message.d.user.username}`);
      if (!approverIds.length) console.log("(No DISCORD_APPROVER_IDS in dashboard/.env, so nobody can approve from Discord yet.)");
    } else if (message.op === 0 && message.t === "INTERACTION_CREATE") {
      handleClick(message.d).catch((error) => console.error("Discord button error:", error.message));
    }
  }

  // ---------- Button clicks ----------

  async function handleClick(interaction) {
    const answer = (type, data) => rest("POST", `/interactions/${interaction.id}/${interaction.token}/callback`, { type, data });
    const whisper = (content) => answer(4, { content, flags: 64 }); // only the clicker sees it

    const [action, id] = String((interaction.data && interaction.data.custom_id) || "").split(":");
    if (!["approve", "reject", "reason"].includes(action) || !/^\d+$/.test(id || "")) return;

    const user = (interaction.member && interaction.member.user) || interaction.user;
    if (!approverIds.includes(user.id)) {
      return whisper("⛔ You are not allowed to approve or reject pushes.");
    }

    // Reject first opens a small form asking for a reason
    if (action === "reject") {
      return answer(9, {
        custom_id: `reason:${id}`,
        title: `Reject push #${id}`,
        components: [{
          type: 1,
          components: [{ type: 4, custom_id: "reason", label: "Why? (optional)", style: 2, required: false, max_length: 300 }],
        }],
      });
    }

    try {
      const request = await onDecision(Number(id), action === "approve" ? "approve" : "reject", {
        reason: action === "reason" ? findReason(interaction.data.components) : "",
        by: user.global_name || user.username,
      });
      return answer(7, render(request)); // replace the message: buttons gone, new status
    } catch (error) {
      return whisper("Could not do that: " + error.message);
    }
  }

  connect();

  return {
    // Posts a new waiting push. Returns the Discord message id.
    async post(request) {
      const sent = await rest("POST", `/channels/${channelId}/messages`, render(request));
      return sent.id;
    },
    // Updates the message of a push after it was decided on the dashboard page or cancelled.
    async update(request) {
      if (!request.discordMessageId) return;
      await rest("PATCH", `/channels/${channelId}/messages/${request.discordMessageId}`, render(request));
    },
  };
}

module.exports = { startDiscordBot, render };
