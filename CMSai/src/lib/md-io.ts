import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { parseContentRelPath } from "@/lib/content-path";

export type ParsedDoc = {
  relPath: string;
  collection: string;
  slug: string;
  series?: string;
  body: string;
  data: Record<string, unknown>;
};

export function walkMarkdown(contentRoot: string): string[] {
  if (!contentRoot || !fs.existsSync(contentRoot)) return [];
  const out: string[] = [];
  const walk = (dir: string) => {
    for (const name of fs.readdirSync(dir)) {
      if (name.startsWith("._") || name === ".DS_Store") continue;
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (name.endsWith(".md")) out.push(full);
    }
  };
  walk(contentRoot);
  return out;
}

export function readMarkdownFile(contentRoot: string, fullPath: string, siteId?: string): ParsedDoc | null {
  const rel = path.relative(contentRoot, fullPath);
  const parsed = parseContentRelPath(rel, siteId);
  if (!parsed) return null;
  const raw = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(raw);
  const slug = String((data as { slug?: string }).slug || parsed.slug);
  const series =
    parsed.series ||
    (typeof (data as { series?: unknown }).series === "string"
      ? String((data as { series: string }).series)
      : undefined);
  const merged: Record<string, unknown> = { ...(data as Record<string, unknown>), slug };
  if (series) merged.series = series;
  return {
    relPath: rel,
    collection: parsed.collection,
    slug,
    series,
    body: content.replace(/^\s+/, ""),
    data: merged,
  };
}

export function writeMarkdownFile(
  filePath: string,
  frontmatter: Record<string, unknown>,
  body: string
) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const serialized = matter.stringify(body.endsWith("\n") ? body : `${body}\n`, frontmatter);
  fs.writeFileSync(filePath, serialized, "utf8");
}

export function parseCatalogTs(source: string): Array<{
  slug: string;
  subtitle?: string;
  image?: string;
  group?: string;
}> {
  const blocks = source.split(/\{\s*slug:/).slice(1);
  return blocks
    .map((block) => {
      const slug = block.match(/^\s*"([^"]+)"/)?.[1];
      if (!slug) return null;
      return {
        slug,
        subtitle: block.match(/subtitle:\s*"([^"]+)"/)?.[1],
        image: block.match(/image:\s*\n?\s*"([^"]+)"/)?.[1],
        group: block.match(/group:\s*"([^"]+)"/)?.[1],
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
}
