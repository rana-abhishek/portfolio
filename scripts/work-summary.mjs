// Writes docs/work-summary.svg (counts only: this repo is public).
// Usage: node scripts/work-summary.mjs [paperclip-issues.json]
// Without a file it reads PAPERCLIP_API_URL, PAPERCLIP_API_KEY and PAPERCLIP_COMPANY_ID.
import assert from "node:assert";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const { PAPERCLIP_API_URL: url, PAPERCLIP_API_KEY: key, PAPERCLIP_COMPANY_ID: company } = process.env;
let issues;
if (process.argv[2]) issues = JSON.parse(readFileSync(process.argv[2], "utf8"));
else {
  assert(url && key && company, "Set the PAPERCLIP_* variables or pass an issues JSON file");
  const res = await fetch(`${url.replace(/\/(api\/?)?$/, "")}/api/companies/${company}/issues`, {
    headers: { Authorization: `Bearer ${key}` },
  });
  assert(res.ok, `Paperclip API ${res.status}`);
  issues = await res.json();
}
assert(Array.isArray(issues) && issues.length, "No issues found");

// shortcut: newest 1000 PRs only, paginate past that
const prs = JSON.parse(execFileSync("gh", ["pr", "list", "--state", "all", "--limit", "1000", "--json", "title,body,headRefName,state,author"], { encoding: "utf8" }));
const source = (p) => p.author.login.startsWith("app/") ? "Bots" : /\bpor-\d+/i.test(`${p.title} ${p.headRefName} ${p.body}`) ? "Paperclip" : "Outside Paperclip";

const groups = [["Paperclip", "#2a78d6"], ["Outside Paperclip", "#1baf7a"], ["Bots", "#eda100"]].map(([name, color]) => {
  const mine = prs.filter((p) => source(p) === name);
  return { name, color, merged: mine.filter((p) => p.state === "MERGED").length, open: mine.filter((p) => p.state === "OPEN").length };
});
const sum = (k) => groups.reduce((n, g) => n + g[k], 0);
assert.equal(sum("merged"), prs.filter((p) => p.state === "MERGED").length);

const max = Math.max(1, ...groups.map((g) => g.merged));
const date = new Date().toISOString().slice(0, 10);
const done = issues.filter((i) => i.status === "done").length;
const bars = groups.map((g, i) => {
  const y = 122 + i * 34, w = Math.round((g.merged / max) * 300);
  return `<text x="24" y="${y + 14}">${g.name}</text><rect x="170" y="${y}" width="${w}" height="18" rx="4" fill="${g.color}"/><text x="${178 + w}" y="${y + 14}">${g.merged} merged, ${g.open} open</text>`;
}).join("\n");

writeFileSync("docs/work-summary.svg", `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="240" viewBox="0 0 640 240" role="img" aria-label="Portfolio work summary, ${date}" font-family="system-ui,sans-serif" font-size="13" fill="#0b0b0b">
<rect width="640" height="240" rx="8" fill="#fcfcfb"/>
<text x="24" y="36" font-size="18" font-weight="600">Portfolio work summary</text>
<text x="24" y="58" fill="#52514e">As of ${date}</text>
<text x="24" y="96" font-size="15">${done} of ${issues.length} Paperclip issues done · ${sum("merged")} pull requests merged · ${sum("open")} open</text>
${bars}
<text x="24" y="228" font-size="11" fill="#52514e">“Paperclip” = the pull request cites a Paperclip issue.</text>
</svg>
`);
console.log(done, issues.length, groups);
