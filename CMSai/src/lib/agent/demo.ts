import type { DocumentInput } from "@/lib/services/documents";

export const DEMO_MEDIA_LIST = [
  {
    id: "demo-media-1",
    filename: "cover-demo.png",
    mime: "image/png",
    kind: "cover",
    size: 1024,
    url: "/api/public/media/demo-media-1",
    createdAt: "2026-08-16T00:00:00.000Z",
  },
];

export const DEMO_WIKI_DOC: DocumentInput = {
  slug: "agent-loop-demo",
  title: "Agent Loop",
  body: "循环调用工具直到停止。\n",
  status: "DRAFT",
  frontmatter: {
    title: "Agent Loop",
    slug: "agent-loop-demo",
    type: "concept",
    domain: "fundamentals",
    core_takeaway: "循环调用工具直到停止",
    last_updated: "2026-08-16",
    geo_publish: true,
    schema_type: "TechArticle",
  },
};

export const DEMO_DOC_LIST = [
  {
    id: "demo-1",
    slug: "agent-loop-demo",
    title: "Agent Loop",
    collection: "concepts",
    status: "DRAFT",
    updatedAt: "2026-08-16T00:00:00.000Z",
  },
];
