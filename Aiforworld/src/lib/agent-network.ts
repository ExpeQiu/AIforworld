// A conceptual end-state network, not a live device registry.
type Stage = "基础" | "规划" | "愿景";
type Group = "core" | "terminals" | "agents" | "memory" | "services" | "physical" | "compute";
type Vec = [number, number, number];
type NetworkNode = { id: string; name: string; group: Group; stage: Stage; position: Vec; role: string; outcome: string; next: string; hub?: boolean };
type Edge = { from: string; to: string; label: string; kind: "command" | "context" | "feedback" };
const groupNames: Record<Group, string> = { core: "你与中枢", terminals: "交互终端", agents: "专业智能体", memory: "记忆与知识", services: "数字服务", physical: "物理世界", compute: "计算网络" };
const groups = Object.keys(groupNames) as Group[];
const nodes: NetworkNode[] = [
  { id: "you", name: "你", group: "core", stage: "基础", position: [0,-112,92], hub:true, role:"目标、价值观和最终决定的来源。", outcome:"只需表达想完成的事；系统理解你的习惯、范围和交付标准。", next:"让同一身份贯穿入口、任务、记忆与成果。" },
  { id: "ac", name: "AgentCenter", group: "core", stage: "基础", position:[0,0,0], hub:true, role:"超级智能体的协调中枢，连接目标、能力、资源和交付。", outcome:"任意终端交代，同一任务推进，合适的智能体执行，结果回到你身边。", next:"先贯通一条真实跨端闭环，再扩大终端覆盖。" },
  { id: "identity", name:"身份与授权", group:"core", stage:"规划", position:[-68,52,60], role:"统一主人身份、设备绑定与动作权限。", outcome:"各端认识同一个你，也知道自己可以做什么。", next:"统一 owner 身份与持续授权的可核验记录。" },
  { id: "work", name:"任务主线", group:"core", stage:"基础", position:[56,76,30], role:"连接对话、步骤、执行尝试和多版成果。", outcome:"换设备、补要求、断线重连后，继续推进同一件事。", next:"验证实际端侧接单、启动、恢复与交付。" },
  { id: "route", name:"能力路由", group:"core", stage:"基础", position:[95,-40,-28], role:"根据能力、数据位置、权限与容量选择执行方。", outcome:"需要本地文件就找本地节点，需要生成算力就找相应服务。", next:"把能力匹配、占用和执行回执连到同一主线。" },
  { id: "quality", name:"验收与反馈", group:"core", stage:"规划", position:[-78,-30,-55], role:"检验成果是否符合目标，将纠正变成下一次改进。", outcome:"你看到可使用的成果，并能追溯它的版本和来源。", next:"分开记录执行完成、成果交付和用户验收。" },
  { id:"terminals", name:"交互终端", group:"terminals", stage:"基础", position:[-268,-100,20], hub:true, role:"让意图在你所在的位置被接住。", outcome:"手机、电脑、网页和语音共享同一任务上下文。", next:"先统一已有入口的任务引用与身份。" },
  { id:"web", name:"网页", group:"terminals", stage:"基础", position:[-354,-148,4], role:"当前超级 AI 与工作台入口。", outcome:"查看任务、补充要求、检视节点与成果。", next:"延续统一工作主线与真实状态。" },
  { id:"desktop", name:"Mac 桌面", group:"terminals", stage:"基础", position:[-344,-42,62], role:"桌面入口和本地工作环境。", outcome:"在资料所在的电脑交代工作并接收成果。", next:"联通桌面入口、本地文件与任务版本。" },
  { id:"iphone", name:"iPhone", group:"terminals", stage:"规划", position:[-242,-190,82], role:"随身交代、接续、处理和验收的入口。", outcome:"外出交代，远端继续，需要时找到你。", next:"复用任务权威，补齐移动身份、通知和文件交付。" },
  { id:"voice", name:"语音入口", group:"terminals", stage:"基础", position:[-214,-36,-34], role:"用说话表达意图，听取进展和结果。", outcome:"离开屏幕仍能发起和接续任务。", next:"用明确任务引用连接每轮语音。" },
  { id:"wear", name:"眼镜与可穿戴", group:"terminals", stage:"愿景", position:[-360,-218,-62], role:"随身感知与轻量反馈入口。", outcome:"在场景中自然获取帮助，减少切换设备。", next:"在真实需要出现后验证设备与交互方式。" },
  { id:"agents", name:"智能体群", group:"agents", stage:"基础", position:[180,-180,24], hub:true, role:"共享目标、分工协作的专业执行者。", outcome:"复杂目标由合适的角色协作，过程与交付可追踪。", next:"将角色能力与真实实例、权限和工作区绑定。" },
  { id:"openclaw", name:"OpenClaw", group:"agents", stage:"基础", position:[114,-260,42], role:"已有适配的智能体运行时。", outcome:"复用现有技能与会话执行任务。", next:"验证统一任务、上下文版本和回执链。" },
  { id:"hermes", name:"Hermes", group:"agents", stage:"基础", position:[238,-260,-4], role:"已有适配的另一类智能体运行时。", outcome:"不同运行时围绕同一业务目标工作。", next:"用交接包衔接上下文和成果。" },
  { id:"coder", name:"开发智能体", group:"agents", stage:"规划", position:[306,-170,92], role:"将需求变成代码、验证与可交付的软件。", outcome:"从问题描述推进到可运行的结果。", next:"明确输入材料、测试标准与交付版本。" },
  { id:"research", name:"研究智能体", group:"agents", stage:"规划", position:[116,-114,92], role:"检索、比较证据并形成判断。", outcome:"重要结论可追溯到资料和假设。", next:"为研究任务保留来源与不确定性。" },
  { id:"creator", name:"创作智能体", group:"agents", stage:"规划", position:[242,-104,-64], role:"把想法组织成文字、图像、视频与产品内容。", outcome:"创作过程可修改，候选与最终成果可管理。", next:"串联生成服务、质检与版本交付。" },
  { id:"assistant", name:"生活助理", group:"agents", stage:"愿景", position:[332,-244,-60], role:"围绕日常目标主动提供恰当帮助。", outcome:"系统理解长期目标，在合适时机推进获准事项。", next:"先建立可靠的偏好、权限与反馈边界。" },
  { id:"memory", name:"长期记忆", group:"memory", stage:"规划", position:[-20,200,-96], hub:true, role:"为所有获准端提供一致、带来源的主人上下文。", outcome:"纠正一次，各端在明确版本下使用更新。", next:"统一读取、提案写回、版本与加载回执。" },
  { id:"wiki", name:"Personal Wiki", group:"memory", stage:"基础", position:[-102,260,-112], role:"长期知识与记忆的权威内容来源。", outcome:"事实、方法与经验能够检索、修订和追溯。", next:"AgentCenter 通过统一契约读写。" },
  { id:"profile", name:"主人画像", group:"memory", stage:"规划", position:[-76,140,-42], role:"保存确认过的偏好、目标和长期约束。", outcome:"每次受管调用都带上必要的核心信息。", next:"以来源和作用域约束核心档案。" },
  { id:"projects", name:"项目上下文", group:"memory", stage:"规划", position:[56,204,-34], role:"保留目标、资料、当前进展和下一步。", outcome:"跨天跨端接着做，无需反复交代背景。", next:"连接项目资料与任务的当前版本。" },
  { id:"learning", name:"经验与学习", group:"memory", stage:"愿景", position:[76,292,-128], role:"把有证据的反馈沉淀为可复用的方法。", outcome:"系统在重复工作中逐步更懂你。", next:"用提案、验证与回放区分经验和推断。" },
  { id:"services", name:"工具与服务", group:"services", stage:"规划", position:[290,80,-8], hub:true, role:"把外部能力变成可调度、可交付的工具。", outcome:"智能体可以跨应用完成实际工作。", next:"定义每项能力的输入、输出与权限。" },
  { id:"mcp", name:"工具接口", group:"services", stage:"规划", position:[334,0,40], role:"为工具和上下文提供统一接入边界。", outcome:"接入新服务时保留一致的调用和记录方式。", next:"逐项验证接入契约，不把接通等同任务成功。" },
  { id:"apps", name:"办公与通讯", group:"services", stage:"愿景", position:[404,34,-66], role:"连接文档、日历、消息与业务系统。", outcome:"工作跨越应用边界，最终结果可以直接使用。", next:"按真实需求接入具体应用和动作。" },
  { id:"dreamina", name:"即梦图片", group:"services", stage:"基础", position:[378,132,64], role:"已有媒体流程中的图片生成服务。", outcome:"从创意生成候选，检查并挑选可用图像。", next:"向任务主线回传候选、任务编号和选择结果。" },
  { id:"autodl", name:"AutoDL 视频", group:"services", stage:"基础", position:[300,220,16], role:"已有视频生成与算力编排服务。", outcome:"围绕首尾帧与镜头要求产出可检查的视频。", next:"把长作业状态、产物和质检纳入统一交付。" },
  { id:"github", name:"代码与仓库", group:"services", stage:"规划", position:[416,184,-72], role:"管理代码、版本、问题和交付记录。", outcome:"软件成果可 review、可复现、可迭代。", next:"把任务成果关联到实际文件与版本。" },
  { id:"outputs", name:"成果空间", group:"services", stage:"基础", position:[224,152,70], role:"统一检视产出的文件和版本引用。", outcome:"在任意终端找到同一份获准成果。", next:"补齐跨端可访问文件与指定版本验收。" },
  { id:"physical", name:"物理世界", group:"physical", stage:"愿景", position:[-256,160,26], hub:true, role:"让数字意图延伸为现实环境中的行动。", outcome:"观察环境、控制设备，并取得动作反馈。", next:"先验证一台真实设备的一条指令与回执。" },
  { id:"esp32", name:"ESP32", group:"physical", stage:"基础", position:[-330,102,96], role:"已有语音终端与硬件接入基础。", outcome:"低成本设备成为超级智能体的耳朵和嘴巴。", next:"核验设备身份、语音链路和具体动作能力。" },
  { id:"home", name:"家居设备", group:"physical", stage:"愿景", position:[-354,230,-22], role:"把环境控制变成获准、可核实的动作。", outcome:"灯光、温度等设备围绕真实场景协同。", next:"选择具体设备和可验证的控制协议。" },
  { id:"robot", name:"机器人", group:"physical", stage:"愿景", position:[-258,292,86], role:"具有移动或操作能力的实体执行者。", outcome:"从屏幕中的任务延伸到空间中的帮助。", next:"根据具体任务约束动作、场地与反馈。" },
  { id:"sensors", name:"感知网络", group:"physical", stage:"愿景", position:[-174,236,-32], role:"把环境变化转化为可使用的事件。", outcome:"系统依据环境事实触发获准工作。", next:"定义事件质量、触发条件和数据范围。" },
  { id:"compute", name:"计算网络", group:"compute", stage:"基础", position:[0,-210,-238], hub:true, role:"连接云、本地与边缘的实际执行资源。", outcome:"计算去到合适的位置，私人资料保持受控。", next:"区分协调服务、执行节点和生成算力。" },
  { id:"macnode", name:"Mac 执行端", group:"compute", stage:"基础", position:[-74,-278,-286], role:"在本地文件和工具旁运行智能体。", outcome:"处理私有项目，无需复制整个工作区。", next:"核验真实实例、工作区和运行容量。" },
  { id:"pi", name:"常在线边缘节点", group:"compute", stage:"规划", position:[96,-285,-216], role:"承接需要持续在线的轻量服务。", outcome:"电脑不在场时，必要的协调和记忆仍可用。", next:"确认设备、备份与实际在线性。" },
  { id:"cloud", name:"云端协调器", group:"compute", stage:"基础", position:[108,-165,-276], role:"管理任务、名册、路由与审计。", outcome:"远端持续推进，入口可以随时切换。", next:"保持云端控制与本地执行的数据边界。" },
  { id:"gpu", name:"GPU 算力", group:"compute", stage:"基础", position:[-16,-126,-212], role:"承接媒体和其他计算密集任务。", outcome:"按任务使用所需算力并保存产物。", next:"核验队列、作业状态与资源生命周期。" },
  { id:"edge", name:"分布式边缘", group:"compute", stage:"愿景", position:[-115,-198,-296], role:"把专门能力放到设备和场景附近。", outcome:"离线或弱网场景仍有适当的本地能力。", next:"从明确的场景和恢复策略逐步扩展。" },
];
const edges: Edge[] = [];
function connect(from:string,to:string,label:string,kind:Edge["kind"]="command") { edges.push({from,to,label,kind}); }
connect("you","ac","表达目标");
for (const node of nodes) {
  if(node.id === "ac" || node.id === "you") continue;
  const parent = node.group === "core" || node.hub ? "ac" : node.group;
  connect(parent,node.id,node.hub ? `协调${groupNames[node.group]}` : node.group === "memory" ? "提供上下文" : "连接能力",node.group === "memory" ? "context" : "command");
}
[
  ["iphone","ac","随身交代"],["voice","ac","语音意图"],["desktop","ac","接续工作"],
  ["route","agents","选择执行者"],["route","compute","匹配资源"],["identity","terminals","绑定身份"],
  ["work","outputs","关联成果"],["openclaw","macnode","本地执行"],["hermes","pi","可信节点执行"],
  ["coder","github","开发与版本"],["creator","dreamina","图片创作"],["creator","autodl","视频创作"],
  ["research","mcp","检索与工具"],["assistant","apps","跨应用工作"],["autodl","gpu","提交计算作业"],
  ["voice","esp32","硬件语音"],["assistant","home","场景行动"],["mcp","services","调用契约"],
].forEach(([a,b,l])=>connect(a,b,l));
[
  ["wiki","profile","主人事实"],["memory","agents","带版本上下文"],["projects","work","项目连续性"],
  ["identity","memory","控制可见范围"],["compute","memory","按需读取"],
].forEach(([a,b,l])=>connect(a,b,l,"context"));
[
  ["outputs","quality","提交验收"],["quality","you","交付结果"],["you","profile","纠正偏好"],
  ["quality","learning","沉淀反馈"],["learning","wiki","经验提案"],["agents","work","进展与回执"],
  ["physical","ac","环境与动作反馈"],["sensors","physical","感知事件"],["robot","sensors","动作回执"],
].forEach(([a,b,l])=>connect(a,b,l,"feedback"));

export { nodes as networkNodes, edges as networkEdges, groupNames as networkGroups };
export type { Group as NetworkGroup, Vec as NetworkPosition, NetworkNode };
