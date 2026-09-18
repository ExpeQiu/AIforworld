#!/usr/bin/env python3
"""sync-wiki.py — 同步 Obsidian Vault → PFwiki沉淀 → CMSai → Wiki content/

链路：Obsidian Vault → PFwiki沉淀 → CMSai DB → content/*.md
"""
import subprocess, json, os, sys, shutil
from pathlib import Path

SPACE     = Path("/Users/qiubin/gitcom/AIforworldspace")
CMS       = SPACE / "CMSai"
ENV_FILE  = CMS / ".env.local"
APPLY     = "--apply" in sys.argv

# PFwiki 沉淀路径
PFWIKI_ROOT = Path("/Users/qiubin/Library/Mobile Documents/iCloud~md~obsidian/Documents/expe/Document/PFwiki")

# PFwiki 子分类映射（wiki → {content-type → subfolder}）
PFWIKI_MAP = {
    "ai-wiki": {
        "concepts": "concepts", "products": "products", "guides": "guides",
        "threads": "threads", "topics": "topics", "compare": "compare", "glossary": "glossary",
    },
    "autocar-wiki": {
        "concepts": "concepts", "products": "products", "guides": "guides",
        "threads": "threads", "topics": "topics", "compare": "compare", "glossary": "glossary",
    },
    "fanc-wiki": {
        "assets": "assets", "concepts": "concepts", "guides": "guides",
        "threads": "threads", "topics": "topics", "compare": "compare", "glossary": "glossary",
    },
}

def load_env():
    env = {}
    for line in ENV_FILE.read_text().splitlines():
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        if "=" in line:
            k, v = line.split("=", 1)
            env[k.strip()] = v.strip().strip('"').strip("'")
    return env

def run(cmd, cwd):
    r = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
    return r.stdout + r.stderr

env = load_env()

SITES = [
    ("ai-wiki",       env.get("VAULT_AI_WIKI_ROOT","")),
    ("autocar-wiki",  env.get("VAULT_AUTOCAR_WIKI_ROOT","")),
    ("fanc-wiki",     env.get("VAULT_FANC_WIKI_ROOT","")),
]

print(f"=== Vault→PFwiki沉淀→CMSai (apply={APPLY}) ===\n")

for site_id, vault_root in SITES:
    print(f"--- {site_id} ---")
    if not vault_root:
        print(f"  [SKIP] VAULT_ROOT未配置")
        continue
    if not Path(vault_root).exists():
        print(f"  [SKIP] Vault不存在: {vault_root}")
        continue
    print(f"  Vault: {vault_root}")

    wiki_content = SPACE / site_id / "content"

    # === Step 1: PFwiki 沉淀（始终执行，与 APPLY 无关）===
    pfwmap = PFWIKI_MAP.get(site_id, {})
    pfwiki_site = PFWIKI_ROOT / site_id
    deposited = 0
    for ctype, subfolder in pfwmap.items():
        src = wiki_content / ctype
        dst = pfwiki_site / subfolder
        if not src.exists():
            continue
        dst.mkdir(parents=True, exist_ok=True)
        for f in src.glob("*.md"):
            shutil.copy2(f, dst / f.name)
            deposited += 1
    print(f"  PFwiki 沉淀: {deposited} 篇 → {PFWIKI_ROOT.name}/{site_id}/")

    # === Step 2: vault-import (Vault → CMSai DB) ===
    cmd = f"npx tsx src/cli/index.ts vault import --site {site_id}" + (" --apply --overwrite" if APPLY else "")
    out = run(cmd, CMS)
    for line in out.splitlines():
        if line.strip():
            print(f"  {line}")

    # === Step 3: export (CMSai DB → content/*.md) ===
    if APPLY:
        print("  >>> 导出到 content/...")
        out = run(f"npx tsx src/cli/index.ts export --site {site_id} --verify", CMS)
        for line in out.splitlines():
            if line.strip():
                print(f"  {line}")
    print()

print("=== 完成 ===")
