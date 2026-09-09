import { getProfile, getTimeline, listBoardsWithProjects } from "@/lib/timeline";
import { Timeline } from "@/components/Timeline";
import { BoardCard } from "@/components/BoardCard";

export default function HomePage() {
  const profile = getProfile();
  const stages = getTimeline();
  const boards = listBoardsWithProjects();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Timeline</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{profile.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{profile.headline}</p>
      {profile.focus ? (
        <p className="mt-2 font-mono text-xs text-sky-800">关注 {profile.focus}</p>
      ) : null}
      {profile.body ? <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600">{profile.body}</p> : null}
      {boards.length ? (
        <section className="mt-12">
          <h2 className="text-sm uppercase tracking-wider text-slate-400">能力板块</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {boards.map((board) => (
              <BoardCard key={board.slug} board={board} />
            ))}
          </div>
        </section>
      ) : null}
      <section className="mt-14">
        <h2 className="text-sm uppercase tracking-wider text-slate-400">阶段时间轴</h2>
        <div className="mt-4">
          <Timeline stages={stages} />
        </div>
      </section>
    </div>
  );
}
