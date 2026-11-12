import type { Metadata } from "next";
import { SubsystemPage, subsystemMetadata, subsystemStaticParams } from "@/lib/subsystem-page";

const platform = "cockpit-assistant";

export function generateStaticParams() {
  return subsystemStaticParams(platform);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return subsystemMetadata(platform, slug);
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <SubsystemPage platformSlug={platform} slug={slug} />;
}
