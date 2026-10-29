import fs from "fs";
import path from "path";

// 环境变量优先级：真实环境变量 > .env.local（本地覆盖）> .env（仓库默认）
//
// 背景（2026-10-29）：此前实现是「先写者胜」，且先加载 .env，
// 导致 .env 里的旧机器路径（/Users/expeqiu/...）压过 .env.local 的本机正确路径，
// 三座 Wiki 的 CMS export 全部 EACCES（mkdir 不存在的目录）。
// 现改为 .env.local 覆盖 .env，真实环境变量仍然最高优先级。
const PRE_EXISTING_KEYS = new Set(Object.keys(process.env));

function parseEnvFile(filePath: string): Map<string, string> {
  const out = new Map<string, string>();
  if (!fs.existsSync(filePath)) return out;
  for (const line of fs.readFileSync(filePath, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    out.set(key, value);
  }
  return out;
}

const base = parseEnvFile(path.join(process.cwd(), ".env"));
const local = parseEnvFile(path.join(process.cwd(), ".env.local"));

for (const [key, value] of base) {
  if (!PRE_EXISTING_KEYS.has(key)) process.env[key] = value;
}
for (const [key, value] of local) {
  if (!PRE_EXISTING_KEYS.has(key)) process.env[key] = value;
}
