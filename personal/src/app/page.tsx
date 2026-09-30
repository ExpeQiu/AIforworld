import { formatPeriod, getProfile, getTimeline, listBoardsWithProjects, listFeaturedProjects, listSkillNodes } from "@/lib/timeline";
import { BoardCard } from "@/components/BoardCard";
import { SkillCard } from "@/components/SkillCard";
import { FeaturedCaseCard } from "@/components/FeaturedCaseCard";
import Link from "next/link";

export default function HomePage() {
  const profile = getProfile();
  const employment = getTimeline().filter((stage) => stage.period_end !== "非任职");
  const boards = listBoardsWithProjects();
  const skillNodes = listSkillNodes();
  const featured = listFeaturedProjects(3);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Home</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{profile.name}</h1>
      <div className="mt-3 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_16rem]">
        <div>
          <p className="max-w-2xl text-lg text-slate-600">{profile.headline}</p>
          {profile.focus ? (
            <p className="mt-2 font-mono text-xs text-sky-800">关注 {profile.focus}</p>
          ) : null}
          {profile.body ? <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600">{profile.body}</p> : null}
        </div>
        <img
          src="/portrait.webp"
          alt={profile.name}
          width={469}
          height={469}
          className="aspect-square w-full max-w-xs object-cover lg:max-w-none"
        />
      </div>

      {featured.length ? (
        <section className="mt-12">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">代表案例</h2>
          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            {featured.map((project) => (
              <FeaturedCaseCard key={project.slug} project={project} />
            ))}
          </div>
        </section>
      ) : null}

      {skillNodes.length ? (
        <section className="mt-14">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm uppercase tracking-wider text-slate-400">一人公司能力</h2>
            <Link href="/skills" className="font-mono text-xs text-sky-800 hover:underline">
              技能图谱
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skillNodes.map((node) => (
              <SkillCard
                key={node.skill.slug}
                skill={node.skill}
                projectCount={node.projects.length}
                productCount={node.products.length}
              />
            ))}
          </div>
        </section>
      ) : null}

      {boards.length ? (
        <section className="mt-14">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm uppercase tracking-wider text-slate-400">领域经验</h2>
            <Link href="/products" className="font-mono text-xs text-sky-800 hover:underline">
              全部产品
            </Link>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {boards.map((board) => (
              <BoardCard key={board.slug} board={board} />
            ))}
          </div>
        </section>
      ) : null}

      {employment.length ? (
        <section className="mt-14">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm uppercase tracking-wider text-slate-400">阶段时间轴</h2>
            <Link href="/timeline" className="font-mono text-xs text-sky-800 hover:underline">
              完整经历
            </Link>
          </div>
          <ol className="mt-4 divide-y divide-slate-200 border-y border-slate-200">
            {employment.map((stage) => (
              <li key={stage.slug}>
                <Link href={`/stages/${stage.slug}`} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-3 hover:text-sky-800">
                  <span className="text-sm font-medium text-slate-900">{stage.title}</span>
                  <span className="font-mono text-xs text-slate-400">
                    {formatPeriod(stage.period_start, stage.period_end)}
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
