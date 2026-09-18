export type MatrixProject = {
  slug: string;
  title: string;
  boards: string[];
};

export type MatrixProduct = {
  slug: string;
  title: string;
};

export type MatrixSkill = {
  slug: string;
  title: string;
  summary: string;
  products: MatrixProduct[];
  projects: MatrixProject[];
};

export type MatrixFilter = {
  skill: string | null;
  board: string | null;
  crossOnly: boolean;
};

export type MatrixRow = {
  skill: MatrixSkill;
  projects: MatrixProject[];
  products: MatrixProduct[];
  crossBoard: boolean;
};

export function uniqueStrings(values: string[] | undefined): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values ?? []) {
    const item = String(value ?? "").trim();
    if (!item || seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

export function uniqueBySlug<T extends { slug: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    const slug = String(item.slug ?? "").trim();
    if (!slug || seen.has(slug)) continue;
    seen.add(slug);
    out.push(item);
  }
  return out;
}

export function normalizeProject(project: MatrixProject): MatrixProject {
  return {
    slug: String(project.slug ?? "").trim(),
    title: project.title,
    boards: uniqueStrings(project.boards),
  };
}

export function skillBoards(skill: MatrixSkill): string[] {
  return uniqueStrings(uniqueBySlug(skill.projects.map(normalizeProject)).flatMap((project) => project.boards));
}

export function isCrossBoard(skill: MatrixSkill): boolean {
  return skillBoards(skill).length >= 2;
}

export function intersectProjects(skill: MatrixSkill, boardSlug?: string | null): MatrixProject[] {
  const projects = uniqueBySlug(skill.projects.map(normalizeProject)).filter((project) => project.slug);
  if (!boardSlug) return projects;
  return projects.filter((project) => project.boards.includes(boardSlug));
}

export function cellCount(skill: MatrixSkill, boardSlug: string): number {
  return intersectProjects(skill, boardSlug).length;
}

export function matrixMaxCell(skills: MatrixSkill[], boards: { slug: string }[]): number {
  let max = 1;
  for (const skill of skills) {
    for (const board of boards) {
      max = Math.max(max, cellCount(skill, board.slug));
    }
  }
  return max;
}

export function filterSkillRows(skills: MatrixSkill[], filter: MatrixFilter): MatrixRow[] {
  return skills
    .filter((skill) => {
      if (filter.skill && skill.slug !== filter.skill) return false;
      if (filter.crossOnly && !isCrossBoard(skill)) return false;
      if (filter.board && cellCount(skill, filter.board) === 0) return false;
      return true;
    })
    .map((skill) => ({
      skill,
      projects: intersectProjects(skill, filter.board),
      products: skill.products,
      crossBoard: isCrossBoard(skill),
    }));
}
