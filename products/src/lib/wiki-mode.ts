export function shouldUseLocalWiki(env: NodeJS.Dict<string | undefined> = process.env): boolean {
  if (env.NEXT_PUBLIC_WIKI_LOCAL === "true") return true;
  if (env.NEXT_PUBLIC_WIKI_LOCAL === "false") return false;
  return env.NODE_ENV !== "production";
}
