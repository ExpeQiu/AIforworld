#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const root = process.argv[2];
if (!root) process.exit(0);
if (!fs.existsSync(root)) process.exit(0);

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.startsWith("._") || entry.name === ".DS_Store") {
      fs.unlinkSync(full);
    }
  }
}

walk(root);
