export function cliActor(): string {
  return process.env.CMS_CLI_ACTOR?.trim() || "cli:local";
}

export function assertCliToken(provided?: string): { ok: true } | { ok: false; error: string } {
  const expected = process.env.CMS_CLI_TOKEN?.trim();
  if (!expected) return { ok: true };
  const got = (provided || process.env.CMS_CLI_AUTH || "").trim();
  if (got !== expected) {
    return { ok: false, error: "CLI token 无效或未提供" };
  }
  return { ok: true };
}
