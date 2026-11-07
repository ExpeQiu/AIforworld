import fs from "fs";
import { parseMarkdownDocument } from "@/lib/agent/markdown";
import type { DocumentInput } from "@/lib/services/documents";
import type { DocumentStatus } from "@/lib/utils";

export function readDocFile(filePath: string, status: DocumentStatus = "DRAFT"): DocumentInput {
  if (!fs.existsSync(filePath)) {
    throw new Error(`文件不存在：${filePath}`);
  }
  const raw = fs.readFileSync(filePath, "utf8");
  return parseMarkdownDocument(raw, status, filePath);
}
