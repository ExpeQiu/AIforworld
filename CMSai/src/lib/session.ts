import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getSession() {
  return getServerSession(authOptions);
}

export async function requireAdminSession() {
  const session = await getSession();
  if (!session?.user?.id) {
    throw new Error("未登录");
  }
  return session;
}
