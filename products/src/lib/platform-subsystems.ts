export type PlatformSubsystem = {
  slug: string;
  title: string;
  summary: string;
  duty: string;
  outside: string;
  extraLabel?: string;
  extraHref?: string;
};

export type ProductPlatform = {
  slug: string;
  title: string;
  mark: string;
  theme: "writing" | "knowledge" | "skills" | "cockpit";
  subsystems: PlatformSubsystem[];
};

export const productPlatforms: ProductPlatform[] = [
  {
    slug: "writing-agent",
    title: "Personal Agent",
    mark: "A /",
    theme: "writing",
    subsystems: [
      {
        slug: "super-ai",
        title: "超级 AI",
        summary: "一句话只落到白名单服务：任务、知识库、技能、输出物、系统和多端。",
        duty: "首页接受文字或按住说话，只进入已经列明的服务。",
        outside: "不在云端执行智能体任务。知识库、技能和输出物留在本机。",
        extraLabel: "仓库",
        extraHref: "https://github.com/ExpeQiu/Magentcenter",
      },
      {
        slug: "device-roster",
        title: "设备名册",
        summary: "未在控制台确认绑定的设备不接任务。已绑定端可以调用另一台设备上的智能体。",
        duty: "通过扫描和绑定维护设备名册，并按设备名切换当前终端。",
        outside: "未确认绑定的设备不接任务。",
      },
      {
        slug: "local-runtime",
        title: "本机执行",
        summary: "OpenClaw 或 Hermes 在本机领取任务。知识库、技能和输出物不放进云端协调器。",
        duty: "连接器装在本机，负责心跳、领取任务和执行。",
        outside: "云端只做协调，不把执行搬上去。",
      },
    ],
  },
  {
    slug: "skill-platform",
    title: "多方协同智能体平台",
    mark: "C /",
    theme: "knowledge",
    subsystems: [
      {
        slug: "desktop",
        title: "桌面工作台",
        summary: "连接平台并登录后，使用多轮聊天、流式回复，以及本地历史。知识库可关联本地目录与企业／个人 Wiki。",
        duty: "登录后在本机工作台聊天，并引用知识库。",
        outside: "授权落盘和应用目录不在这个子系统里完成。",
        extraLabel: "仓库",
        extraHref: "https://github.com/ExpeQiu/CPclaw",
      },
      {
        slug: "authorized-tasks",
        title: "授权任务",
        summary: "新建任务要指定绝对路径授权目录。执行模式可暂存报告，审阅通过后才落盘。",
        duty: "任务只在指定的授权目录里进行，审阅通过后才写入。",
        outside: "不负责应用目录和应用契约。",
      },
      {
        slug: "harness-bench",
        title: "harness技能工作台",
        summary: "从本机 TPCstore 根目录读取应用清单。已验证的例子是接入 CutPot，由宿主启动服务并打开编辑页。",
        duty: "从本机目录添加驱动应用，校验后再打开工作页。",
        outside: "不含远程市场下载、签名更新和正式交付。",
      },
    ],
  },
  {
    slug: "knowledge-space",
    title: "企业AIGC创作平台",
    mark: "A /",
    theme: "skills",
    subsystems: [
      {
        slug: "content-assistant",
        title: "内容创作助手",
        summary: "负责文案与内容生产，在企业AIGC创作平台里完成撰写和修改。",
        duty: "撰写和修改文案，把内容生产留在这个子系统里。",
        outside: "图片、视频和企业 Wiki 由另外两个子系统承担。",
        extraLabel: "仓库",
        extraHref: "https://github.com/ExpeQiu/TPDHermes",
      },
      {
        slug: "image-video",
        title: "图&视频创作平台",
        summary: "负责图片和视频创作，在企业AIGC创作平台里完成视觉内容。",
        duty: "完成图片和视频，把视觉内容生产留在这个子系统里。",
        outside: "文案和企业 Wiki 由另外两个子系统承担。",
      },
      {
        slug: "enterprise-wiki",
        title: "企业wiki知识库",
        summary: "把企业知识整理成可检索、可引用的 Wiki，从企业AIGC创作平台进入。",
        duty: "整理可检索、可引用的企业知识。",
        outside: "文案、图片和视频由另外两个子系统承担。",
        extraLabel: "站点入口",
        extraHref: "https://autocar.aiforworld.cn",
      },
    ],
  },
  {
    slug: "cockpit-assistant",
    title: "IP-GEO",
    mark: "I /",
    theme: "cockpit",
    subsystems: [
      {
        slug: "geo-workflow",
        title: "GEO工作流",
        summary: "知识库支持切片和向量召回。生成任务经过审核后，同步到目标站点、WordPress、HTTP API 和远端静态页面。",
        duty: "把资料做成可审核、可发布，并同步到多个站点的内容。",
        outside: "技术发布和技术 IP 货架由另外两个子系统承担。",
        extraLabel: "仓库",
        extraHref: "https://github.com/ExpeQiu/GEOflow",
      },
      {
        slug: "tech-publish",
        title: "技术发布平台",
        summary: "IP-GEO 的子系统，负责技术内容的发布。",
        duty: "承接技术内容发布，不承担内容生成链路本身。",
        outside: "内容生成、审核和多站点同步在 GEO工作流里完成。",
      },
      {
        slug: "tech-ip-shelf",
        title: "技术IP货架",
        summary: "IP-GEO 的子系统，负责整理和陈列技术 IP。",
        duty: "把技术 IP 整理成可以查找和选用的货架。",
        outside: "内容生成和站点发布不在这个子系统里完成。",
      },
    ],
  },
];

export function getProductPlatform(slug: string) {
  return productPlatforms.find((item) => item.slug === slug) ?? null;
}

export function getPlatformSubsystem(platformSlug: string, subsystemSlug: string) {
  const platform = getProductPlatform(platformSlug);
  const subsystem = platform?.subsystems.find((item) => item.slug === subsystemSlug) ?? null;
  if (!platform || !subsystem) return null;
  return { platform, subsystem };
}

export function subsystemHref(platformSlug: string, subsystemSlug: string) {
  return `/${platformSlug}/${subsystemSlug}`;
}

export function allSubsystemPaths() {
  return productPlatforms.flatMap((platform) =>
    platform.subsystems.map((item) => subsystemHref(platform.slug, item.slug)),
  );
}
