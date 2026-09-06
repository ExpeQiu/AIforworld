import "../../prisma/load-env";
import { prisma } from "@/lib/prisma";
import { runCli } from "./program";

async function main() {
  const code = await runCli(process.argv.slice(2));
  await prisma.$disconnect().catch(() => undefined);
  process.exit(code);
}

void main();
