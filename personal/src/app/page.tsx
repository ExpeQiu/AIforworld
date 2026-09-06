import { getProfile, getTimeline } from "@/lib/timeline";
import { Timeline } from "@/components/Timeline";

export default function HomePage() {
  const profile = getProfile();
  const stages = getTimeline();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-8">
      <p className="font-mono text-xs uppercase tracking-[0.2em] text-slate-400">Timeline</p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-slate-900">{profile.name}</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">{profile.headline}</p>
      {profile.focus ? (
        <p className="mt-2 font-mono text-xs text-sky-800">关注 {profile.focus}</p>
      ) : null}
      {profile.body ? <p className="mt-6 max-w-2xl text-sm leading-relaxed text-slate-600">{profile.body}</p> : null}
      <section className="mt-12">
        <Timeline stages={stages} />
      </section>
    </div>
  );
}
