import { listBoards, listSkillNodes } from "@/lib/timeline";
import { SkillAtlas } from "@/components/SkillAtlas";

export default function SkillsPage() {
  const nodes = listSkillNodes();
  const boards = listBoards();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Skills</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">技能图谱</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">
        按板块、知识层与知识形态交叉看能力。标签外链 Wiki，项目名回到履历详情。
      </p>
      <div className="mt-10">
        <SkillAtlas nodes={nodes} boards={boards} />
      </div>
    </div>
  );
}
