import type { Metadata } from "next";
import { ResourceBoard } from "@/components/products/ResourceBoard";
import { defaultResourceBoard } from "@/lib/resource-boards";

export const metadata: Metadata = {
  title: "资源目录",
  description: "浏览 TPCstore 应用、开源技能包与Qbin的 GitHub 项目。",
  alternates: { canonical: "/resources" },
};

export default function ResourcesPage() {
  return <ResourceBoard board={defaultResourceBoard} />;
}
