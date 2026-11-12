export type ResourceCard = {
  name: string;
  text: string;
  href: string;
  action: string;
};

export type ResourceBoard = {
  slug: string;
  title: string;
  summary: string;
  items: ResourceCard[];
};

const githubProfile = "https://github.com/ExpeQiu";

export const resourceBoards: ResourceBoard[] = [
  {
    slug: "harness",
    title: "Harness 工作台",
    summary: "从 CPclaw 的「拓展 → 驱动应用 → 从 TPCstore 添加」接入本机应用。",
    items: [
      {
        name: "CutPot",
        text: "视频剪辑应用。接入 TPCstore 后，由 CPclaw 启动本机服务并打开编辑页。",
        href: "/skill-platform#use-cases",
        action: "查看接入说明",
      },
    ],
  },
  {
    slug: "skills",
    title: "Skill技能仓",
    summary: "推荐可复用的开源 Agent Skills 资源包。",
    items: [
      {
        name: "Vercel Agent Skills",
        text: "适合前端项目，包含 React 性能实践和网页界面检查技能。",
        href: "https://github.com/vercel-labs/agent-skills",
        action: "查看技能包",
      },
      {
        name: "Anthropic 示例技能",
        text: "从技能编写、网页测试和设计示例入手。仓库中也有采用单独许可的文档技能，可在各技能目录查看。",
        href: "https://github.com/anthropics/skills",
        action: "查看示例",
      },
    ],
  },
  {
    slug: "github",
    title: "我的开源项目",
    summary: "Qbin在 GitHub 上维护的项目，涵盖 Agent 编排、桌面工作台、知识库和内容工程。",
    items: [
      { name: "AgentCenter", text: "OpenClaw 与 Hermes 的跨设备任务编排。", href: `${githubProfile}/Magentcenter`, action: "查看仓库" },
      { name: "TPDHermes", text: "统一多模型路由、MCP 工具和知识库检索。", href: `${githubProfile}/TPDHermes`, action: "查看仓库" },
      { name: "CPclaw", text: "本机桌面工作台，支持聊天、知识库和授权目录内的任务。", href: `${githubProfile}/CPclaw`, action: "查看仓库" },
      { name: "GEOflow", text: "面向 GEO 的内容生成、审核和多站点分发。", href: `${githubProfile}/GEOflow`, action: "查看仓库" },
      { name: "AIforworldspace", text: "产品站、个人站、Wiki 与内容管理工具所在的工作空间。", href: `${githubProfile}/AIforworldspace`, action: "查看仓库" },
    ],
  },
];

export const defaultResourceBoard = resourceBoards[0];

export function getResourceBoard(slug: string) {
  return resourceBoards.find((board) => board.slug === slug) ?? null;
}
