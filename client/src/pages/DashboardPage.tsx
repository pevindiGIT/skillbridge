import { Link } from "react-router";
import { Page, PageHeader } from "../components/ui/app";
import { LoadError, Loading } from "../components/ui/state";
import { useProfile } from "../components/ui/useProfile";
import { useApi } from "../lib/useApi";

const card = "rounded-2xl border border-line bg-white p-6";
const h2 = "mb-1 text-lg font-semibold";

type Row = {
  skill: { id: number; name: string };
  currentLevel: number;
  requiredLevel: number;
  importance: number;
  gap: number;
};
type Analysis = { currentSkills: Row[]; missingSkills: Row[]; skillGaps: Row[] };
type Dashboard = {
  targetCareer: { id: number; name: string } | null;
  readinessPercent: number | null;
  skills: { total: number; learned: number; missing: number; gaps: number };
  topSkillGaps: Row[];
  roadmap: { total: number; completed: number; percent: number } | null;
  projects: { inProgress: number; completed: number };
};

const barColor = (value: number) => (value >= 100 ? "bg-success" : value >= 50 ? "bg-brand-blue" : "bg-brand");

export default function DashboardPage() {
  const { profile } = useProfile();
  const dash = useApi<Dashboard>("/api/me/dashboard");
  const analysis = useApi<Analysis>(dash.data?.targetCareer ? "/api/me/analysis" : null);
  const firstName = profile.name.split(" ")[0];

  const header = (
    <PageHeader
      title={firstName ? `Welcome back, ${firstName}!` : "Welcome back!"}
      lead="Here is where you stand on your career path today."
    >
      <Link
        to="/skills"
        className="whitespace-nowrap rounded-[10px] bg-brand px-[18px] py-2.5 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca]"
      >
        Update skills
      </Link>
    </PageHeader>
  );

  const d = dash.data;
  const error = dash.error ?? analysis.error;
  if (dash.loading || error || !d) {
    return (
      <Page width="max-w-[1180px]">
        {header}
        {dash.loading && <Loading />}
        {error && (
          <LoadError
            error={error}
            onRetry={() => {
              dash.reload();
              analysis.reload();
            }}
          />
        )}
      </Page>
    );
  }

  if (!d.targetCareer) {
    return (
      <Page width="max-w-[1180px]">
        {header}
        <section className="rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] p-8 text-white">
          <h2 className="mb-1.5 text-[26px] font-bold">Pick a career goal to get started</h2>
          <p className="mb-5 text-slate-300">
            Choose the career you are aiming for. Your readiness score, skill gaps and roadmap are built around it.
          </p>
          <Link
            to="/careers"
            className="inline-flex h-11 items-center rounded-[10px] bg-white px-5 font-semibold text-ink hover:bg-indigo-50"
          >
            Explore careers
          </Link>
        </section>
      </Page>
    );
  }

  const rows = [...(analysis.data?.currentSkills ?? []), ...(analysis.data?.missingSkills ?? [])].sort(
    (a, b) => b.importance - a.importance || a.skill.name.localeCompare(b.skill.name),
  );
  const percent = d.readinessPercent ?? 0;
  const steps = d.topSkillGaps.slice(0, 3);

  return (
    <Page width="max-w-[1180px]">
      {header}

      <div className="mb-5 grid gap-5 min-[1001px]:grid-cols-[1.4fr_1fr]">
        <section
          aria-labelledby="goal"
          className="relative overflow-hidden rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] p-6 text-white"
        >
          <div className="pointer-events-none absolute -right-[60px] -top-[60px] size-[260px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.6),transparent_70%)]" />
          <p id="goal" className="relative text-sm text-slate-400">
            Career goal
          </p>
          <h3 className="relative mb-5 mt-1.5 text-[30px] font-bold leading-[1.3]">
            {d.targetCareer.name}
          </h3>
          <div className="relative flex flex-wrap gap-2">
            {rows.slice(0, 10).map((s) => (
              <span
                key={s.skill.id}
                className={`rounded-full border px-3 py-1 text-sm ${s.gap === 0 ? "border-success text-green-300" : "border-[#475569] text-slate-300"}`}
              >
                {s.skill.name}
              </span>
            ))}
            {rows.length > 10 && (
              <span className="px-1 py-1 text-sm text-slate-400">+{rows.length - 10} more</span>
            )}
          </div>
        </section>

        <section aria-labelledby="ready" className={card}>
          <h2 id="ready" className={h2}>
            Readiness score
          </h2>
          <p className="mb-4 text-sm text-muted">
            Based on your current skills
          </p>
          <div className="flex flex-col items-start gap-6 min-[761px]:flex-row min-[761px]:items-center">
            <div
              role="img"
              aria-label={`Readiness ${percent} percent`}
              style={{ background: `conic-gradient(var(--color-brand) ${percent}%, var(--color-line) 0)` }}
              className="grid size-[132px] shrink-0 place-items-center rounded-full"
            >
              <b className="grid size-[100px] place-items-center rounded-full bg-white text-[30px] font-bold">
                {percent}%
              </b>
            </div>
            <div className="space-y-2 text-sm text-muted">
              <p>
                <span className="font-semibold text-ink">{d.skills.gaps}</span>{" "}
                {d.skills.gaps === 1 ? "skill gap" : "skill gaps"} to close
              </p>
              <p>
                <span className="font-semibold text-ink">{d.skills.learned}</span> of {d.skills.total} tracked skills learned
              </p>
              <p>
                Roadmap:{" "}
                {d.roadmap ? `${d.roadmap.completed} of ${d.roadmap.total} steps done` : "not started"}
              </p>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="overview" className={`${card} mb-5`}>
        <h2 id="overview" className={h2}>
          Skills overview
        </h2>
        <p className="mb-4 text-sm text-muted">Your level against what {d.targetCareer.name} needs</p>
        {analysis.loading && <Loading />}
        {!analysis.loading && rows.length === 0 && (
          <p className="text-sm text-muted">This career has no required skills yet.</p>
        )}
        <div className="grid gap-x-10 gap-y-4 min-[1001px]:grid-cols-2">
          {rows.map((s) => {
            const value = s.requiredLevel > 0 ? Math.min(100, Math.round((s.currentLevel / s.requiredLevel) * 100)) : 100;
            return (
              <div key={s.skill.id}>
                <div className="mb-1.5 flex justify-between text-sm font-medium">
                  <span>{s.skill.name}</span>
                  <span className="text-muted">
                    {s.currentLevel} of {s.requiredLevel}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-line">
                  <div className={`h-full rounded-full ${barColor(value)}`} style={{ width: `${value}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="next" className={card}>
        <h2 id="next" className={h2}>
          Recommended next steps
        </h2>
        <p className="text-sm text-muted">
          The fastest ways to close your biggest gaps
        </p>
        {steps.length === 0 && (
          <p className="mt-4 text-sm text-muted">You meet every requirement for this career. Nice work.</p>
        )}
        <div className="mt-4 grid gap-4 min-[1001px]:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.skill.id}
              className="flex flex-col gap-1.5 rounded-xl border border-line p-4 transition-colors hover:border-brand"
            >
              <span className="self-start rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-brand">
                {s.importance >= 4 ? "High priority" : "Medium"}
              </span>
              <h3 className="mt-1 text-base font-bold">Improve {s.skill.name}</h3>
              <p className="flex-1 text-sm text-muted">
                You are at level {s.currentLevel} and the role needs level {s.requiredLevel}.
              </p>
              <Link to="/roadmap" className="text-sm font-semibold text-brand-blue">
                Open roadmap →
              </Link>
            </div>
          ))}
        </div>
      </section>
    </Page>
  );
}
