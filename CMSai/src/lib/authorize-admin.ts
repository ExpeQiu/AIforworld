import { log } from "@/lib/logger";

export type AdminRecord = {
  id: string;
  name: string;
  role: string;
  passwordHash: string;
};

export type AuthEnv = {
  NODE_ENV?: string;
  AUTH_ALLOW_ENV_ADMIN?: string;
  ADMIN_USER?: string;
  ADMIN_PASSWORD?: string;
};

export type AuthUser = {
  id: string;
  name: string;
  role: string;
};

export function envAdminAllowed(env: AuthEnv = process.env): boolean {
  if ((env.NODE_ENV || "").toLowerCase() === "production") return false;
  if (env.AUTH_ALLOW_ENV_ADMIN !== "true") return false;
  return Boolean(env.ADMIN_USER && env.ADMIN_PASSWORD);
}

export async function authorizeAdmin(
  identifier: string,
  password: string,
  deps: {
    findUser: (id: string) => Promise<AdminRecord | null>;
    verifyPassword: (password: string, hash: string) => Promise<boolean>;
    env?: AuthEnv;
  }
): Promise<AuthUser | null> {
  const env = deps.env ?? process.env;
  const user = await deps.findUser(identifier);
  if (user) {
    const ok = await deps.verifyPassword(password, user.passwordHash);
    if (ok) {
      log("info", "auth_ok", { identifier, source: "db" });
      return { id: user.id, name: user.name, role: user.role };
    }
    log("warn", "auth_bad_password", { identifier });
    return null;
  }

  if ((env.NODE_ENV || "").toLowerCase() === "production") {
    log("warn", "auth_user_missing", { identifier, production: true });
    return null;
  }

  if (env.AUTH_ALLOW_ENV_ADMIN !== "true") {
    log("warn", "auth_user_missing", { identifier, envAdmin: false });
    return null;
  }

  if (!env.ADMIN_USER || !env.ADMIN_PASSWORD) {
    log("error", "auth_env_incomplete", { identifier });
    return null;
  }

  if (identifier === env.ADMIN_USER && password === env.ADMIN_PASSWORD) {
    log("info", "auth_ok", { identifier, source: "env" });
    return { id: "env-admin", name: identifier, role: "admin" };
  }

  log("warn", "auth_env_mismatch", { identifier });
  return null;
}
