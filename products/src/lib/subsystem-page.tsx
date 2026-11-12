import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SubsystemDetail } from "@/components/products/SubsystemDetail";
import { getPlatformSubsystem, getProductPlatform } from "@/lib/platform-subsystems";
import { logProduct } from "@/lib/log";

export function subsystemStaticParams(platformSlug: string) {
  return getProductPlatform(platformSlug)?.subsystems.map((item) => ({ slug: item.slug })) ?? [];
}

export async function subsystemMetadata(platformSlug: string, slug: string): Promise<Metadata> {
  const found = getPlatformSubsystem(platformSlug, slug);
  if (!found) return { title: "子系统" };
  return {
    title: found.subsystem.title,
    description: found.subsystem.summary,
    alternates: { canonical: `/${platformSlug}/${found.subsystem.slug}` },
  };
}

export function SubsystemPage({ platformSlug, slug }: { platformSlug: string; slug: string }) {
  const found = getPlatformSubsystem(platformSlug, slug);
  if (!found) {
    logProduct("warn", "subsystem_missing", { platform: platformSlug, slug });
    notFound();
  }
  logProduct("info", "subsystem_page", { platform: platformSlug, slug });
  return <SubsystemDetail platform={found.platform} subsystem={found.subsystem} />;
}
