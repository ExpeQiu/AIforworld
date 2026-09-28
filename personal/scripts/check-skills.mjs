#!/usr/bin/env node
/**
 * 校验 personal 内容字段、引用和 Wiki 链接。正式内容只读。
 */
import path from "path";
import { fileURLToPath } from "url";
import { checkPersonalContent } from "./content-check.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const contentRoot = process.env.PERSONAL_CONTENT_ROOT || path.join(ROOT, "content");
const spaceFile = process.env.KNOWLEDGE_SPACE_PATH || path.resolve(ROOT, "../architecture/knowledge-space.yml");

const { errors, skills, products, projects } = checkPersonalContent(contentRoot, { spaceFile });

for (const error of errors) {
  console.error(`[check-skills] FAIL ${error.file} ${error.field}: ${error.message}`);
}

if (errors.length > 0) {
  console.error(`[check-skills] failed errors=${errors.length} skills=${skills} products=${products} projects=${projects}`);
  process.exit(1);
}

console.log(`[check-skills] passed errors=0 skills=${skills} products=${products} projects=${projects}`);
