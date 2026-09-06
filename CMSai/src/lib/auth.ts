import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { findAdminUserByIdentifier, verifyPassword } from "@/lib/auth-utils";
import { log } from "@/lib/logger";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        identifier: { label: "账号", type: "text" },
        password: { label: "密码", type: "password" },
      },
      async authorize(credentials) {
        const identifier = credentials?.identifier?.trim();
        const password = credentials?.password;
        if (!identifier || !password) return null;

        const adminUser = await findAdminUserByIdentifier(identifier).catch((err) => {
          log("error", "auth_db_failed", { err: String(err) });
          return null;
        });
        if (adminUser) {
          const ok = await verifyPassword(password, adminUser.passwordHash);
          if (ok) {
            return {
              id: adminUser.id,
              name: adminUser.name,
              role: adminUser.role,
            };
          }
          return null;
        }

        const envUser = process.env.ADMIN_USER || "admin";
        const envPass = process.env.ADMIN_PASSWORD || "admin";
        if (identifier === envUser && password === envPass) {
          return { id: "env-admin", name: identifier, role: "admin" };
        }
        return null;
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 24 * 60 * 60 },
  pages: { signIn: "/login" },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "admin";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = (token.role as string) ?? "admin";
      }
      return session;
    },
  },
};
