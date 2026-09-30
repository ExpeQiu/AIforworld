import type { Metadata } from "next";
import { getTimeline } from "@/lib/timeline";
import { Timeline } from "@/components/Timeline";
import { logResume } from "@/lib/log";

export const metadata: Metadata = {
  title: "经历",
  description: "任职阶段与重点项目。",
  alternates: { canonical: "/timeline" },
};

export default function TimelinePage() {
  const stages = getTimeline();
  const employment = stages
    .filter((stage) => stage.period_end !== "非任职")
    .map((stage) => {
      const hidden = stage.projects.filter((project) => project.home && !project.timeline).map((project) => project.slug);
      if (hidden.length) logResume("info", "timeline_projects_hidden", { stage: stage.slug, slugs: hidden });
      return { ...stage, projects: stage.projects.filter((project) => project.home && project.timeline) };
    });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Timeline</p>
      <h1 className="mt-3 text-3xl font-semibold text-slate-900">阶段时间轴</h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-600">任职阶段与挂在该阶段上的重点项目。</p>
      <div className="mt-10">
        <Timeline stages={employment} />
      </div>
    </div>
  );
}
