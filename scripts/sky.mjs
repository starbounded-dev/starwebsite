// Rebuilds the home-page star chart from public commit history.
//
//   npm run sky:sync
//
// Each public repo below is cloned (bare) into a temp folder. Pass
// --repo <key>=<path> to read an existing clone instead, which is much faster
// for LuxEngine:
//
//   npm run sky:sync -- --repo lux=../lux-linux/luxengine
//
// Only list repositories that are public on GitHub: subjects are published.
// Two files are written. lib/sky.json has what the chart needs to draw;
// public/sky.json has the commit subjects, fetched after the page loads. Row n
// in one is row n in the other.
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TIME_ZONE = "America/Toronto";
const EPOCH = "2024-07-01";

// Order matters: lib/sky.ts refers to these by index.
const repos = [
  { key: "lux", slug: "starbounded-dev/LuxEngine", ref: "dev" },
  { key: "launcher", slug: "starbounded-dev/starbounded-launcher", ref: "master" },
  { key: "site", slug: "starbounded-dev/starwebsite", ref: "master" },
];
// The launcher is a fork, so its history is mostly upstream's. Only the
// studio's own commits count, and bots and merges are left out everywhere.
const authors = ["Pier-Olivier Boulianne", "sheazywi", "sheazy_wi"];

const local = new Map();
process.argv.forEach((arg, i) => {
  if (arg !== "--repo") return;
  const [key, ...rest] = (process.argv[i + 1] ?? "").split("=");
  local.set(key, path.resolve(rest.join("=")));
});

const git = (cwd, ...args) =>
  execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 1 << 28,
    env: { ...process.env, TZ: TIME_ZONE, GIT_LFS_SKIP_SMUDGE: "1" },
  });

const parts = new Intl.DateTimeFormat("en-CA", {
  timeZone: TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function localTime(seconds) {
  const p = Object.fromEntries(
    parts.formatToParts(new Date(seconds * 1000)).map((x) => [x.type, x.value]),
  );
  const day = Math.round(
    (Date.parse(`${p.year}-${p.month}-${p.day}`) - Date.parse(EPOCH)) / 864e5,
  );
  return { day, minute: Number(p.hour) * 60 + Number(p.minute) };
}

const magnitude = (lines) => (lines < 10 ? 0 : lines < 100 ? 1 : lines < 1000 ? 2 : 3);

const temp = mkdtempSync(path.join(tmpdir(), "sky-"));
const rows = [];
try {
  repos.forEach((repo, index) => {
    let cwd = local.get(repo.key);
    let ref = `origin/${repo.ref}`;
    if (!cwd) {
      cwd = path.join(temp, repo.key);
      ref = repo.ref;
      git(root, "clone", "--quiet", "--bare", "--single-branch", "--branch", repo.ref, `https://github.com/${repo.slug}.git`, cwd);
    }
    const log = git(cwd, "log", ref, "--no-merges", "--shortstat", "--format=%x1e%H%x1f%at%x1f%an%x1f%s");
    for (const entry of log.split("\x1e").slice(1)) {
      const [head, ...stat] = entry.split("\n");
      const [hash, at, author, subject] = head.split("\x1f");
      if (!authors.includes(author)) continue;
      const lines = [...stat.join(" ").matchAll(/(\d+) (?:insertion|deletion)/g)].reduce(
        (sum, m) => sum + Number(m[1]),
        0,
      );
      rows.push({ at: Number(at), ...localTime(Number(at)), size: magnitude(lines), repo: index, hash: hash.slice(0, 10), subject });
    }
  });
} finally {
  rmSync(temp, { recursive: true, force: true });
}

rows.sort((a, b) => a.at - b.at);
if (rows.length === 0) throw new Error("No commits found; the existing files were left alone.");

const line = (value) => JSON.stringify(value);
writeFileSync(
  path.join(root, "lib/sky.json"),
  `{"epoch":"${EPOCH}","syncedDay":${localTime(Date.now() / 1000).day},"stars":[\n${rows
    .map((r) => line([r.day, r.minute, r.size, r.repo]))
    .join(",\n")}\n]}\n`,
);
writeFileSync(
  path.join(root, "public/sky.json"),
  `[\n${rows.map((r) => line([r.hash, r.subject])).join(",\n")}\n]\n`,
);
console.log(`${rows.length} stars from ${repos.length} repositories.`);
for (const [index, repo] of repos.entries())
  console.log(`  ${repo.key}: ${rows.filter((r) => r.repo === index).length}`);
