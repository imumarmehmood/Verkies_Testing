// Runs inside GitHub Actions (see .github/workflows/discord-approval.yml).
// Reads what happened to the pull request and posts one message in Discord.

const fs = require("fs");

const event = JSON.parse(fs.readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
const pr = event.pull_request;
const webhook = process.env.DISCORD_WEBHOOK_URL;

if (!webhook) {
  console.error("The DISCORD_WEBHOOK_URL secret is missing. Add it in Settings -> Secrets and variables -> Actions.");
  process.exit(1);
}

const base = pr.base.ref;
const name = `#${pr.number} ${pr.title}`;
let title;
let color;
let text;

if (["opened", "reopened", "ready_for_review"].includes(event.action)) {
  if (pr.draft) process.exit(0); // drafts are not ready for approval yet
  title = `📝 Waiting for approval: ${name}`;
  color = 0xf1c40f; // yellow
  text = `**${pr.user.login}** wants to add changes to \`${base}\`. Open the link to check them and approve.`;
} else if (event.action === "closed" && pr.merged) {
  title = `✅ Approved: ${name}`;
  color = 0x2ecc71; // green
  text = `Approved by **${pr.merged_by ? pr.merged_by.login : "someone"}** and added to \`${base}\`. The live site updates in 1–2 minutes.`;
} else if (event.action === "closed") {
  title = `❌ Rejected: ${name}`;
  color = 0xe74c3c; // red
  text = `Closed without approval. Nothing was added to \`${base}\`.`;
} else {
  process.exit(0);
}

const message = {
  username: "Verkies GitHub",
  allowed_mentions: { parse: [] }, // never ping @everyone from a title
  embeds: [{
    title: title.slice(0, 256),
    url: pr.html_url,
    color,
    description: text,
    fields: [
      { name: "Branch", value: `\`${pr.head.ref}\` → \`${base}\``, inline: true },
      { name: "Changes", value: `${pr.commits} commit(s), ${pr.changed_files} file(s), +${pr.additions} / -${pr.deletions}`, inline: true },
    ],
    footer: { text: event.repository.full_name },
  }],
};

fetch(webhook, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(message),
}).then(async (res) => {
  if (!res.ok) {
    console.error(`Discord answered ${res.status}: ${await res.text()}`);
    process.exit(1);
  }
  console.log("Sent to Discord:", title);
});
