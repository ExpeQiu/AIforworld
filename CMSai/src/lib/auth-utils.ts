import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function findAdminUserByIdentifier(identifier: string) {
  return prisma.adminUser.findUnique({ where: { identifier } });
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash);
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}
