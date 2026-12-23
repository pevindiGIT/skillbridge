import { useState, type FormEvent } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { Field, SelectField } from "../components/ui/form";
import { LoadError, Loading } from "../components/ui/state";
import { useToast } from "../components/ui/useToast";
import { collectErrors } from "../components/ui/validate";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const card = "mb-5 rounded-2xl border border-line bg-white p-6";
const WEEKS = 6;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

type Dashboard = {
  skills: { learned: number };
  roadmap: { percent: number } | null;
  projects: { completed: number; completedProjects: { id: number; title: string; difficulty: string }[] };
};
type UserSkill = { level: number; skill: { id: number; name: string } };
type History = { entries: { minutesSpent: number; loggedAt: string }[]; totalMinutes: number };

/** Hours per week for the last six weeks, oldest first; the last bar is the past seven days. */
function weeklyHours(entries: History["entries"]) {
  const now = Date.now();
  const hours = Array<number>(WEEKS).fill(0);
  for (const e of entries) {
    const age = Math.floor((now - new Date(e.loggedAt).getTime()) / WEEK_MS);
    if (age >= 0 && age < WEEKS) hours[WEEKS - 1 - age] += e.minutesSpent / 60;
  }
  return hours.map((h) => Math.round(h * 10) / 10);
}

const barColor = (value: number) => (value >= 100 ? "bg-success" : value >= 50 ? "bg-brand-blue" : "bg-brand");
const difficultyNames: Record<string, string> = { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };

export default function ProgressPage() {
  const dashboard = useApi<Dashboard>("/api/me/dashboard");
  const mine = useApi<{ skills: UserSkill[] }>("/api/me/skills");
  // shortcut: reads the latest 100 log entries, so weekly totals undercount if more than 100 were logged in six weeks.
  const history = useApi<History>("/api/me/progress?limit=100");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formKey, setFormKey] = useState(0);
  const [message, notify] = useToast();

  const loading = dashboard.loading || mine.loading || history.loading;
  const error = dashboard.error ?? mine.error ?? history.error;
  const header = (
    <PageHeader title="My progress" lead="Track your career development journey.">
      <Bell />
    </PageHeader>
  );
  if (loading || error || !dashboard.data || !mine.data || !history.data) {
    return (
      <Page width="max-w-[1000px]">
        {header}
        {loading && <Loading />}
        {error && (
          <LoadError
            error={error}
            onRetry={() => {
              dashboard.reload();
              mine.reload();
              history.reload();
            }}
          />
        )}
      </Page>
    );
  }

  const d = dashboard.data;
  const weeks = weeklyHours(history.data.entries);
  const hours = Math.round((history.data.totalMinutes / 60) * 10) / 10;
  const skills = mine.data.skills.map((s) => ({
    id: s.skill.id,
    name: s.skill.name,
    value: Math.round((s.level / 4) * 100),
  }));
  const projects = d.projects.completedProjects;
  const stats = [
    { icon: "➜", color: "bg-brand", value: `${d.roadmap?.percent ?? 0}%`, label: "Roadmap progress" },
    { icon: "✦", color: "bg-brand-blue", value: d.skills.learned, label: "Skills learned" },
    { icon: "❐", color: "bg-success", value: d.projects.completed, label: "Projects completed" },
    { icon: "◷", color: "bg-brand", value: hours, label: "Learning hours" },
  ];

  async function onLog(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const minutes = Number(data.get("minutes"));
    const skillName = String(data.get("skill") ?? "");
    const found = collectErrors(form, {
      minutes: (!Number.isInteger(minutes) || minutes < 1 || minutes > 1440) && "Enter whole minutes from 1 to 1440.",
    });
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await api("/api/me/progress", "POST", {
        minutesSpent: minutes,
        skillId: mine.data?.skills.find((s) => s.skill.name === skillName)?.skill.id,
        note: String(data.get("note") ?? "").trim() || undefined,
      });
      notify("Study time logged");
      setFormKey((k) => k + 1);
      history.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not log your study time.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page width="max-w-[1000px]">
      {header}
      <section
        aria-label="Overall progress"
        className="mb-5 grid grid-cols-1 gap-4 min-[421px]:grid-cols-2 min-[901px]:grid-cols-4"
      >
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-line bg-white p-5"
          >
            <div
              aria-hidden="true"
              className={`mb-3.5 grid size-[38px] place-items-center rounded-[10px] text-[17px] text-white ${s.color}`}
            >
              {s.icon}
            </div>
            <b className="block text-[30px] font-bold leading-[1.1]">
              {s.value}
            </b>
            <span className="text-sm text-muted">{s.label}</span>
          </div>
        ))}
      </section>

      <section aria-labelledby="activity" className={card}>
        <h2 id="activity" className="mb-1 text-lg font-semibold">
          Learning activity
        </h2>
        <p className="mb-4 text-sm text-muted">Hours you studied each week (W6 is the last seven days)</p>
        <div className="overflow-x-auto">
          <ActivityChart weeks={weeks} />
        </div>
      </section>

      <section aria-labelledby="log" className={card}>
        <h2 id="log" className="mb-1 text-lg font-semibold">
          Log study time
        </h2>
        <p className="mb-4 text-sm text-muted">Add the time you spent learning today.</p>
        <form key={formKey} onSubmit={onLog} noValidate className="grid gap-4 min-[761px]:grid-cols-[140px_1fr_1fr_auto] min-[761px]:items-start">
          <Field label="Minutes" name="minutes" type="number" min={1} max={1440} inputMode="numeric" error={errors.minutes} />
          <SelectField label="Skill (optional)" name="skill" placeholder="No skill" options={skills.map((x) => x.name)} />
          <Field label="Note (optional)" name="note" maxLength={1000} autoComplete="off" />
          <button
            type="submit"
            disabled={busy}
            className="h-[46px] cursor-pointer self-end rounded-[10px] bg-brand px-5 font-semibold text-white transition-colors hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy ? "Saving…" : "Log time"}
          </button>
        </form>
      </section>

      <section aria-labelledby="development" className={card}>
        <h2 id="development" className="mb-1 text-lg font-semibold">
          Skill development
        </h2>
        <p className="mb-4 text-sm text-muted">
          Your level in each skill you track, out of advanced
        </p>
        {skills.length === 0 && <p className="text-sm text-muted">Add skills on the My skills page to see them here.</p>}
        <div className="space-y-4">
          {skills.map((s) => (
            <div key={s.id}>
              <div className="mb-1.5 flex justify-between text-sm font-medium">
                <span>{s.name}</span>
                <span className="text-muted">{s.value}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${barColor(s.value)}`}
                  style={{ width: `${s.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="completed" className={card}>
        <h2 id="completed" className="mb-1 text-lg font-semibold">
          Completed projects
        </h2>
        <p className="mb-4 text-sm text-muted">Projects you have finished</p>
        {projects.length === 0 && <p className="text-sm text-muted">No finished projects yet.</p>}
        <ul className="grid gap-2.5">
          {projects.map((p) => (
            <li
              key={p.id}
              className="flex items-center gap-3 rounded-[10px] bg-surface px-3.5 py-3 font-medium"
            >
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-success text-[13px] font-bold text-white"
              >
                ✓
              </span>
              {p.title}
              <small className="ml-auto text-[13px] font-normal text-muted">
                {difficultyNames[p.difficulty] ?? p.difficulty}
              </small>
            </li>
          ))}
        </ul>
      </section>
      <Toast message={message} />
    </Page>
  );
}

function ActivityChart({ weeks }: { weeks: number[] }) {
  const top = Math.max(3, Math.ceil(Math.max(...weeks) / 3) * 3);
  const y = (hours: number) => 200 - (180 * hours) / top;

  return (
    <svg
      viewBox="0 0 520 240"
      role="img"
      aria-label={`Weekly learning hours: ${weeks.join(", ")}`}
      className="block h-auto w-full min-w-[420px] fill-muted text-xs"
    >
      {[0, top / 3, (2 * top) / 3, top].map((t) => (
        <g key={t}>
          <line x1="44" x2="510" y1={y(t)} y2={y(t)} className="stroke-line" />
          <text x="8" y={y(t) + 4}>
            {t}h
          </text>
        </g>
      ))}
      {weeks.map((hours, i) => {
        const x = 52 + i * ((510 - 52 - 44) / (weeks.length - 1));
        return (
          <g key={i}>
            <rect
              x={x}
              y={y(hours)}
              width="44"
              height={200 - y(hours)}
              rx="8"
              className={`transition-opacity hover:opacity-80 ${i === weeks.length - 1 ? "fill-brand" : "fill-indigo-200"}`}
            />
            <text
              x={x + 22}
              y={y(hours) - 8}
              textAnchor="middle"
              className="fill-ink font-semibold"
            >
              {hours > 0 ? `${hours}h` : ""}
            </text>
            <text x={x + 22} y="222" textAnchor="middle">
              W{i + 1}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
