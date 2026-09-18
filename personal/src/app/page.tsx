import { getProfile, getTimeline, listBoardsWithProjects, listFeaturedProjects, listProductsByLine, listSkillNodes } from "@/lib/timeline";
import { Timeline } from "@/components/Timeline";
import { BoardCard } from "@/components/BoardCard";
import { SkillCard } from "@/components/SkillCard";
import { ProductCard } from "@/components/ProductCard";
import { FeaturedCaseCard } from "@/components/FeaturedCaseCard";
import Link from "next/link";

export default function HomePage() {
  const profile = getProfile();
  const stages = getTimeline();
  const boards = listBoardsWithProjects();
  const skillNodes = listSkillNodes();
  const productLines = listProductsByLine();
  const featured = listFeaturedProjects(3);
  const projectCountByProduct = new Map<string, number>();
  for (const stage of stages) {
    for (const project of stage.projects) {
      for (const product of project.resolvedProducts) {
        projectCountByProduct.set(product.slug, (projectCountByProduct.get(product.slug) ?? 0) + 1);
      }
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Home</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{profile.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{profile.headline}</p>
      {profile.focus ? (
        <p className="mt-2 font-mono text-xs text-sky-800">关注 {profile.focus}</p>
      ) : null}
      {profile.body ? <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600">{profile.body}</p> : null}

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
            <h2 className="text-sm uppercase tracking-wider text-slate-400">一人公司技能</h2>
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

      {productLines.length ? (
        <section className="mt-14">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-sm uppercase tracking-wider text-slate-400">过往产品</h2>
            <Link href="/products" className="font-mono text-xs text-sky-800 hover:underline">
              全部产品
            </Link>
          </div>
          <div className="mt-4 space-y-8">
            {productLines.map((group) => (
              <div key={group.line}>
                <h3 className="font-mono text-xs uppercase tracking-wider text-slate-500">{group.label}</h3>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {group.products.map((product) => (
                    <ProductCard
                      key={product.slug}
                      product={product}
                      projectCount={projectCountByProduct.get(product.slug) ?? 0}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {boards.length ? (
        <section className="mt-14">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">项目板块</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {boards.map((board) => (
              <BoardCard key={board.slug} board={board} />
            ))}
          </div>
        </section>
      ) : null}

      <section id="timeline" className="mt-14 scroll-mt-20">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">阶段时间轴</h2>
        <div className="mt-4">
          <Timeline stages={stages} />
        </div>
      </section>
    </div>
  );
}
