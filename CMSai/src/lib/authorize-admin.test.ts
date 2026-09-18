import { describe, expect, it } from "vitest";
import { authorizeAdmin, envAdminAllowed } from "@/lib/authorize-admin";

const dbUser = {
  id: "u1",
  name: "管理员",
  role: "admin",
  passwordHash: "hash",
};

describe("authorizeAdmin", () => {
  it("数据库用户密码正确则登录", async () => {
    const user = await authorizeAdmin("admin", "secret", {
      findUser: async () => dbUser,
      verifyPassword: async (password, hash) => password === "secret" && hash === "hash",
      env: { NODE_ENV: "production" },
    });
    expect(user?.id).toBe("u1");
  });

  it("错误密码不能登录", async () => {
    const user = await authorizeAdmin("admin", "wrong", {
      findUser: async () => dbUser,
      verifyPassword: async () => false,
      env: { NODE_ENV: "development", AUTH_ALLOW_ENV_ADMIN: "true", ADMIN_USER: "admin", ADMIN_PASSWORD: "admin" },
    });
    expect(user).toBeNull();
  });

  it("用户不存在且未开环境备用则拒绝", async () => {
    const user = await authorizeAdmin("nobody", "x", {
      findUser: async () => null,
      verifyPassword: async () => false,
      env: { NODE_ENV: "development" },
    });
    expect(user).toBeNull();
  });

  it("数据库异常向上抛出，不进入环境备用", async () => {
    await expect(
      authorizeAdmin("admin", "admin", {
        findUser: async () => {
          throw new Error("db down");
        },
        verifyPassword: async () => true,
        env: { NODE_ENV: "development", AUTH_ALLOW_ENV_ADMIN: "true", ADMIN_USER: "admin", ADMIN_PASSWORD: "admin" },
      })
    ).rejects.toThrow("db down");
  });

  it("生产环境禁止环境备用登录", async () => {
    const user = await authorizeAdmin("admin", "admin", {
      findUser: async () => null,
      verifyPassword: async () => false,
      env: {
        NODE_ENV: "production",
        AUTH_ALLOW_ENV_ADMIN: "true",
        ADMIN_USER: "admin",
        ADMIN_PASSWORD: "admin",
      },
    });
    expect(user).toBeNull();
  });

  it("开发环境需显式开关和完整凭据", async () => {
    const incomplete = await authorizeAdmin("admin", "admin", {
      findUser: async () => null,
      verifyPassword: async () => false,
      env: { NODE_ENV: "development", AUTH_ALLOW_ENV_ADMIN: "true" },
    });
    expect(incomplete).toBeNull();

    const ok = await authorizeAdmin("dev", "pass", {
      findUser: async () => null,
      verifyPassword: async () => false,
      env: {
        NODE_ENV: "development",
        AUTH_ALLOW_ENV_ADMIN: "true",
        ADMIN_USER: "dev",
        ADMIN_PASSWORD: "pass",
      },
    });
    expect(ok).toEqual({ id: "env-admin", name: "dev", role: "admin" });
  });
});

describe("envAdminAllowed", () => {
  it("生产或缺少开关时为 false", () => {
    expect(envAdminAllowed({ NODE_ENV: "production", AUTH_ALLOW_ENV_ADMIN: "true", ADMIN_USER: "a", ADMIN_PASSWORD: "b" })).toBe(
      false
    );
    expect(envAdminAllowed({ NODE_ENV: "development", ADMIN_USER: "a", ADMIN_PASSWORD: "b" })).toBe(false);
    expect(envAdminAllowed({ NODE_ENV: "development", AUTH_ALLOW_ENV_ADMIN: "true" })).toBe(false);
  });
});
