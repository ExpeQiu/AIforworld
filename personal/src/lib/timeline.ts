import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { logResume } from "@/lib/log";
import { resolveSkills, type WikiSkill, type ResolvedSkill } from "@/lib/wiki-links";

const CONTENT_ROOT = path.join(process.cwd(), "content");

export type Profile = {
  name: string;
  headline: string;
  focus: string;
  body: string;
};

export type Stage = {
  title: string;
  slug: string;
  period_start: string;
  period_end: string;
  org: string;
  role: string;
  order: number;
  body: string;
};

export type Board = {
  title: string;
  slug: string;
  order: number;
  summary: string;
  body: string;
};

export type Project = {
  title: string;
  slug: string;
  stage: string;
  period: string;
  highlight: boolean;
  summary: string;
  boards: string[];
  skills: WikiSkill[];
  resolvedSkills: ResolvedSkill[];
  body: string;
};

export type StageWithProjects = Stage & {
  projects: Project[];
};

export type BoardWithProjects = Board & {
  projects: Project[];
};

function readMd(filePath: string) {
  const raw = fs.readFileSync(filePath, "utf8");
  return matter(raw);
}

export function getProfile(): Profile {
  const filePath = path.join(CONTENT_ROOT, "profile.md");
  const { data, content } = readMd(filePath);
  return {
    name: String(data.name ?? "示例履历"),
    headline: String(data.headline ?? ""),
    focus: String(data.focus ?? ""),
    body: content.trim(),
  };
}

export function listStages(): Stage[] {
  const dir = path.join(CONTENT_ROOT, "stages");
  const stages = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        period_start: String(data.period_start ?? ""),
        period_end: String(data.period_end ?? ""),
        org: String(data.org ?? ""),
        role: String(data.role ?? ""),
        order: Number(data.order ?? 0),
        body: content.trim(),
      };
    })
    .sort((a, b) => b.order - a.order);
  logResume("info", "stages_loaded", { count: stages.length });
  return stages;
}

export function getStage(slug: string): Stage | null {
  return listStages().find((s) => s.slug === slug) ?? null;
}

function parseStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item).trim()).filter(Boolean);
}

export function listBoards(): Board[] {
  const dir = path.join(CONTENT_ROOT, "boards");
  if (!fs.existsSync(dir)) {
    logResume("warn", "boards_missing", { dir });
    return [];
  }
  const boards = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        order: Number(data.order ?? 0),
        summary: String(data.summary ?? ""),
        body: content.trim(),
      };
    })
    .sort((a, b) => a.order - b.order);
  logResume("info", "boards_loaded", { count: boards.length });
  return boards;
}

export function getBoard(slug: string): Board | null {
  return listBoards().find((b) => b.slug === slug) ?? null;
}

export function getBoardWithProjects(slug: string): BoardWithProjects | null {
  const board = getBoard(slug);
  if (!board) return null;
  const projects = listProjects().filter((p) => p.boards.includes(slug));
  return { ...board, projects };
}

export function listBoardsWithProjects(): BoardWithProjects[] {
  const projects = listProjects();
  return listBoards().map((board) => ({
    ...board,
    projects: projects.filter((p) => p.boards.includes(board.slug)),
  }));
}

function parseSkills(raw: unknown): WikiSkill[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => ({
      label: String(item.label ?? ""),
      site: item.site as WikiSkill["site"],
      type: String(item.type ?? ""),
      slug: String(item.slug ?? ""),
    }))
    .filter((s) => s.label && s.site && s.type && s.slug);
}

export function listProjects(): Project[] {
  const dir = path.join(CONTENT_ROOT, "projects");
  const projects = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".md"))
    .map((f) => {
      const { data, content } = readMd(path.join(dir, f));
      const skills = parseSkills(data.skills);
      return {
        title: String(data.title ?? ""),
        slug: String(data.slug ?? f.replace(/\.md$/, "")),
        stage: String(data.stage ?? ""),
        period: String(data.period ?? ""),
        highlight: Boolean(data.highlight),
        summary: String(data.summary ?? ""),
        boards: parseStringList(data.boards),
        skills,
        resolvedSkills: resolveSkills(skills),
        body: content.trim(),
      };
    });
  logResume("info", "projects_loaded", {
    count: projects.length,
    skills: projects.reduce((n, p) => n + p.resolvedSkills.length, 0),
  });
  return projects;
}

export function getProject(slug: string): Project | null {
  return listProjects().find((p) => p.slug === slug) ?? null;
}

export function boardsForProject(project: Project): Board[] {
  const set = new Set(project.boards);
  return listBoards().filter((b) => set.has(b.slug));
}

export function getTimeline(): StageWithProjects[] {
  const projects = listProjects();
  return listStages().map((stage) => ({
    ...stage,
    projects: projects.filter((p) => p.stage === stage.slug),
  }));
}

export function formatPeriod(start: string, end: string) {
  if (!end) return `${start} — 至今`;
  return `${start} — ${end}`;
}

export type SkillRef = {
  slug: string;
  title: string;
};

export type SkillNode = {
  key: string;
  skill: ResolvedSkill;
  projects: SkillRef[];
  boards: SkillRef[];
};

export function listSkillNodes(): SkillNode[] {
  const projects = listProjects();
  const boards = listBoards();
  const boardMap = new Map(boards.map((b) => [b.slug, b]));
  const map = new Map<string, SkillNode>();

  for (const project of projects) {
    for (const skill of project.resolvedSkills) {
      const key = `${skill.site}:${skill.slug}`;
      const node = map.get(key) ?? { key, skill, projects: [], boards: [] };
      if (!node.projects.some((p) => p.slug === project.slug)) {
        node.projects.push({ slug: project.slug, title: project.title });
      }
      for (const boardSlug of project.boards) {
        const board = boardMap.get(boardSlug);
        if (board && !node.boards.some((b) => b.slug === board.slug)) {
          node.boards.push({ slug: board.slug, title: board.title });
        }
      }
      map.set(key, node);
    }
  }

  const nodes = [...map.values()].sort((a, b) => {
    if (b.boards.length !== a.boards.length) return b.boards.length - a.boards.length;
    if (b.projects.length !== a.projects.length) return b.projects.length - a.projects.length;
    return a.skill.label.localeCompare(b.skill.label, "zh");
  });

  logResume("info", "skill_atlas_built", {
    skills: nodes.length,
    cross: nodes.filter((n) => n.boards.length > 1).length,
    projects: projects.length,
  });
  return nodes;
}
