import fs from "node:fs";
import path from "node:path";
import { dispatchAgentCommand } from "@/lib/agent/dispatch";

const SITE = "autocar-wiki";

async function main() {
  const dir = process.argv[2];
  const limit = Number(process.argv[3] || "0");
  const actor = process.env.CMS_CLI_ACTOR || "cli:local";
  let files = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
  if (limit > 0) files = files.slice(0, limit);
  let ok = 0;
  const errs: any[] = [];
  const t0 = Date.now();
  for (let i = 0; i < files.length; i++) {
    const fp = path.join(dir, files[i]);
    const md = fs.readFileSync(fp, "utf8");
    const fm = md.split("---")[1] || "";
    const slug = (fm.split("\n").find((l) => l.startsWith("slug:")) || "")
      .split(":").slice(1).join(":").trim().replace(/^['"]|['"]$/g, "");
    const ctx = { channel: "cli" as const, actor, demo: false, confirm: true };
    const v = await dispatchAgentCommand("docs-validate", { site: SITE, markdown: md, status: "DRAFT" }, ctx);
    if (!v.ok) { errs.push([files[i], "validate", v.error]); continue; }
    const u = await dispatchAgentCommand("docs-upsert", { site: SITE, markdown: md, status: "DRAFT", confirm: true }, ctx);
    if (!u.ok) { errs.push([files[i], "upsert", u.error]); continue; }
    const p = await dispatchAgentCommand("docs-publish", { site: SITE, slug, confirm: true }, ctx);
    if (!p.ok) { errs.push([files[i], "publish", p.error]); continue; }
    ok++;
    if ((i + 1) % 10 === 0 || i === files.length - 1) {
      const el = ((Date.now() - t0) / 1000).toFixed(1);
      console.log("[" + (i + 1) + "/" + files.length + "] ok=" + ok + " err=" + errs.length + " " + el + "s");
    }
  }
  console.log("=== ok=" + ok + " err=" + errs.length + " 用时 " + ((Date.now() - t0) / 1000).toFixed(1) + "s ===");
  for (const e of errs.slice(0, 20)) console.log("ERR", JSON.stringify(e));
}

main().catch((e) => { console.error("FATAL", e); process.exit(1); });
