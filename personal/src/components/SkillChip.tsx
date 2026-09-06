import type { ResolvedSkill } from "@/lib/wiki-links";

export function SkillChip({ skill }: { skill: ResolvedSkill }) {
  return (
    <a
      href={skill.href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 font-mono text-xs text-sky-800 transition hover:bg-sky-50 hover:text-sky-900"
    >
      <span>{skill.label}</span>
      <span className="text-slate-400">{skill.siteName}</span>
    </a>
  );
}

export function SkillChipList({ skills }: { skills: ResolvedSkill[] }) {
  if (!skills.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={`${skill.site}-${skill.slug}`}>
          <SkillChip skill={skill} />
        </li>
      ))}
    </ul>
  );
}
