export type MapTechnique = {
  id: string;
  name: string;
  description: string;
  keyInnovation?: string;
  coverImage?: string;
  order: number;
  parentId: string | null;
};

export type MapDomain = {
  id: string;
  name: string;
  order: number;
  backgroundImage?: string;
  techniques: MapTechnique[];
};

export async function getKnowledgeMap(): Promise<{ domains: MapDomain[] }> {
  const { fetchCmsMap, isCmsMockMode } = await import("@/lib/cms-client");
  if (isCmsMockMode()) return getMockKnowledgeMap();
  try {
    const domains = await fetchCmsMap();
    return { domains };
  } catch (err) {
    console.warn("[map] cms fallback", err);
    return getMockKnowledgeMap();
  }
}

export function getMockKnowledgeMap(): { domains: MapDomain[] } {
  return {
    domains: [
      {
        id: "domain-agent",
        name: "Agent 工程",
        order: 1,
        backgroundImage:
          "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
        techniques: [
          {
            id: "t-loop",
            name: "Agent Loop",
            description: "感知—规划—行动—观察的核心循环与停止条件。",
            keyInnovation: "可中断、可恢复的会话状态机",
            order: 1,
            parentId: null,
          },
          {
            id: "t-tools",
            name: "工具调用",
            description: "函数/MCP/浏览器等工具的统一调度与权限边界。",
            order: 2,
            parentId: null,
          },
          {
            id: "t-memory",
            name: "记忆分层",
            description: "短期上下文、长期记忆与资产化召回。",
            order: 3,
            parentId: null,
          },
          {
            id: "t-multi",
            name: "多 Agent",
            description: "角色分工、消息总线与 SOP 编排。",
            order: 4,
            parentId: null,
          },
          {
            id: "t-harness",
            name: "Harness",
            description: "运行时注入、生命周期与可观测性。",
            order: 5,
            parentId: null,
          },
          {
            id: "t-eval",
            name: "评测门禁",
            description: "任务成功率、轨迹质量与回归基线。",
            order: 6,
            parentId: null,
          },
        ],
      },
      {
        id: "domain-knowledge",
        name: "知识与检索",
        order: 2,
        backgroundImage:
          "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80",
        techniques: [
          {
            id: "k-chunk",
            name: "切分策略",
            description: "按语义与结构切分，降低噪声、提升召回精度。",
            order: 1,
            parentId: null,
          },
          {
            id: "k-embed",
            name: "向量检索",
            description: "Embedding 与向量库检索管线。",
            order: 2,
            parentId: null,
          },
          {
            id: "k-rerank",
            name: "重排",
            description: "交叉编码器/业务规则对候选结果再排序。",
            order: 3,
            parentId: null,
          },
          {
            id: "k-cite",
            name: "引用溯源",
            description: "回答附带来源锚点，抑制幻觉。",
            order: 4,
            parentId: null,
          },
          {
            id: "k-geo",
            name: "GEO 结构化",
            description: "面向生成式引擎的 Schema 与权威发布。",
            order: 5,
            parentId: null,
          },
          {
            id: "k-wiki",
            name: "Wiki 管道",
            description: "文档同步、校验与多站发布。",
            order: 6,
            parentId: null,
          },
        ],
      },
      {
        id: "domain-physical",
        name: "物理与出行 AI",
        order: 3,
        backgroundImage:
          "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=1200&q=80",
        techniques: [
          {
            id: "p-world",
            name: "世界模型",
            description: "对物理动态的预测与规划表示。",
            order: 1,
            parentId: null,
          },
          {
            id: "p-vla",
            name: "VLA",
            description: "视觉—语言—动作一体化策略。",
            order: 2,
            parentId: null,
          },
          {
            id: "p-adas",
            name: "智能驾驶",
            description: "感知、规划与车载算力栈。",
            order: 3,
            parentId: null,
          },
          {
            id: "p-cockpit",
            name: "智能座舱",
            description: "多模态交互与场景服务。",
            order: 4,
            parentId: null,
          },
          {
            id: "p-eea",
            name: "电子电气架构",
            description: "域控与整车软件平台演进。",
            order: 5,
            parentId: null,
          },
          {
            id: "p-safety",
            name: "安全与 ODD",
            description: "运行设计域与功能安全边界。",
            order: 6,
            parentId: null,
          },
        ],
      },
    ],
  };
}
