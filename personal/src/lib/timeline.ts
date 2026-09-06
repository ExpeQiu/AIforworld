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

export type Project = {
  title: string;
  slug: string;
  stage: string;
  period: string;
  highlight: boolean;
  summary: string;
  skills: WikiSkill[];
  resolvedSkills: ResolvedSkill[];
  body: string;
};

export type StageWithProjects = Stage & {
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
