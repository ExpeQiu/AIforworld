import Link from "next/link";
import { listProjects } from "@/lib/timeline";
import { SkillChip } from "@/components/SkillChip";
import type { ResolvedSkill } from "@/lib/wiki-links";

export default function SkillsPage() {
  const projects = listProjects();
  const grouped = new Map<string, { siteName: string; skills: Map<string, { skill: ResolvedSkill; projects: string[] }> }>();

  for (const project of projects) {
    for (const skill of project.resolvedSkills) {
      const group = grouped.get(skill.site) ?? { siteName: skill.siteName, skills: new Map() };
      const existing = group.skills.get(skill.slug);
      if (existing) {
        existing.projects.push(project.title);
      } else {
        group.skills.set(skill.slug, { skill, projects: [project.title] });
      }
      grouped.set(skill.site, group);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Skills</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">技能与知识点</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">按目标站分组。标签外链 Wiki，项目名回到履历详情。</p>
      <div className="mt-10 space-y-12">
        {[...grouped.entries()].map(([site, group]) => (
          <section key={site}>
            <h2 className="text-sm uppercase tracking-wider text-slate-400">{group.siteName}</h2>
            <ul className="mt-4 space-y-4">
              {[...group.skills.values()].map(({ skill, projects: names }) => (
                <li key={skill.slug} className="border-t border-slate-200 pt-4">
                  <SkillChip skill={skill} />
                  <p className="mt-2 text-sm text-slate-600">
                    出现于{" "}
                    {names.map((title, i) => {
                      const slug = projects.find((p) => p.title === title)?.slug;
                      return (
                        <span key={title}>
                          {i > 0 ? "、" : null}
                          {slug ? (
                            <Link href={`/projects/${slug}`} className="text-sky-800 hover:underline">
                              {title}
                            </Link>
                          ) : (
                            title
                          )}
                        </span>
                      );
                    })}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
