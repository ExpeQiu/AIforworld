import Link from "next/link";

type SkillRef = {
  title: string;
  slug: string;
};

export function DimChip({ skill }: { skill: SkillRef }) {
  return (
    <Link
      href={`/skills/${skill.slug}`}
      className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-1 font-mono text-xs text-indigo-800 hover:bg-indigo-100"
    >
      {skill.title}
    </Link>
  );
}

export function DimChipList({ skills }: { skills: SkillRef[] }) {
  if (!skills.length) return null;
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li key={skill.slug}>
          <DimChip skill={skill} />
        </li>
      ))}
    </ul>
  );
}
