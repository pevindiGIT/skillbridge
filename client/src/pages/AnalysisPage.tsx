import { Link } from "react-router";
import { Bell, Page, PageHeader } from "../components/ui/app";

const card = "rounded-2xl border border-line bg-white p-6";

/** Levels run from 1 to 4. */
const skills = [
  { name: "HTML", current: 3, required: 3 },
  { name: "CSS", current: 2, required: 3 },
  { name: "JavaScript", current: 2, required: 4 },
  { name: "React", current: 1, required: 3 },
  { name: "Git", current: 2, required: 2 },
];

const have = skills.filter((s) => s.current >= s.required);
const gaps = skills.filter((s) => s.current < s.required);

function Level({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2.5 text-sm font-semibold">
      <div className="flex gap-[3px]" aria-hidden="true">
        {[1, 2, 3, 4].map((n) => (
          <i
            key={n}
            className={`h-2 w-[22px] rounded-full ${n <= value ? color : "bg-line"}`}
          />
        ))}
      </div>
      {value}
    </div>
  );
}

export default function AnalysisPage() {
  return (
    <Page width="max-w-[1000px]">
      <PageHeader
        title="Skill gap analysis"
        lead="See how your skills compare with your target career."
      >
        <Bell />
      </PageHeader>

      <section
        aria-labelledby="target"
        className="relative mb-5 overflow-hidden rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] p-6 text-white"
      >
        <div className="pointer-events-none absolute -right-[60px] -top-[80px] size-[280px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.6),transparent_70%)]" />
        <div className="relative grid items-center gap-6 min-[761px]:grid-cols-[1fr_auto]">
          <div>
            <p id="target" className="text-sm text-slate-400">
              Target career
            </p>
            <h3 className="mb-1.5 mt-1 text-[30px] font-bold leading-[1.2]">
              Frontend Developer
            </h3>
            <Link
              to="/careers"
              className="text-sm font-medium text-indigo-300 hover:underline"
            >
              Change career
            </Link>
          </div>
          <div className="min-[761px]:text-right">
            <b className="block text-5xl font-bold leading-none">72%</b>
            <span className="text-sm text-slate-400">Career readiness</span>
          </div>
          <div
            role="progressbar"
            aria-label="Career readiness"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={72}
            className="h-2.5 overflow-hidden rounded-full bg-white/15 min-[761px]:col-span-2"
          >
            <div className="h-full w-[72%] rounded-full bg-linear-to-r from-brand to-brand-blue" />
          </div>
          <p className="text-sm text-slate-300 min-[761px]:col-span-2">
            Improve {gaps.length} skills to become job-ready for this role.
          </p>
        </div>
      </section>

      <section aria-labelledby="comparison" className={`${card} mb-5`}>
        <h2 id="comparison" className="mb-1 text-lg font-semibold">
          Skill comparison
        </h2>
        <p className="mb-4 text-sm text-muted">
          Your level compared with what the role needs (1 to 4).
        </p>
        <div className="-mx-6 overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr className="border-y border-line bg-surface">
                {["Skill", "Current", "Required", "Status"].map((h) => (
                  <th
                    key={h}
                    className="px-6 py-2.5 text-left text-sm font-medium text-muted"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {skills.map((s) => {
                const gap = s.required - s.current;
                return (
                  <tr
                    key={s.name}
                    className="border-b border-line last:border-0"
                  >
                    <td className="px-6 py-3.5 font-semibold">{s.name}</td>
                    <td className="px-6 py-3.5">
                      <Level
                        value={s.current}
                        color={gap > 0 ? "bg-brand" : "bg-success"}
                      />
                    </td>
                    <td className="px-6 py-3.5">
                      <Level value={s.required} color="bg-navy" />
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${gap > 0 ? "bg-amber-100 text-amber-700" : "bg-green-100 text-success"}`}
                      >
                        {gap > 0 ? `Gap of ${gap}` : "On track"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="mt-3.5 flex gap-4 text-[13px] text-muted">
          <span className="before:mr-1.5 before:inline-block before:size-2.5 before:rounded-[3px] before:bg-brand">
            Your level
          </span>
          <span className="before:mr-1.5 before:inline-block before:size-2.5 before:rounded-[3px] before:bg-navy">
            Required level
          </span>
        </div>
      </section>

      <div className="grid gap-5 min-[761px]:grid-cols-2">
        <SkillList
          title="Skills you have"
          lead="You meet the required level."
          mark="✓"
          color="bg-success"
          items={have.map((s) => ({ name: s.name }))}
        />
        <SkillList
          title="Skills to improve"
          lead="These are below the required level."
          mark="!"
          color="bg-amber-500"
          items={gaps.map((s) => ({
            name: s.name,
            note: `Level ${s.current} of ${s.required}`,
          }))}
        />
      </div>

      <div className="mt-7 text-center">
        <Link
          to="/roadmap"
          className="inline-flex h-[50px] items-center rounded-xl bg-brand px-8 font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca]"
        >
          Generate roadmap
        </Link>
        <p className="mt-2.5 text-sm text-muted">
          We will build a learning plan around your {gaps.length} gaps.
        </p>
      </div>
    </Page>
  );
}

function SkillList({
  title,
  lead,
  mark,
  color,
  items,
}: {
  title: string;
  lead: string;
  mark: string;
  color: string;
  items: { name: string; note?: string }[];
}) {
  return (
    <section className={card}>
      <h2 className="mb-1 text-lg font-semibold">{title}</h2>
      <p className="mb-4 text-sm text-muted">{lead}</p>
      <ul className="grid gap-2.5">
        {items.map((s) => (
          <li
            key={s.name}
            className="flex items-center gap-3 rounded-[10px] bg-surface px-3.5 py-2.5 font-medium"
          >
            <span
              aria-hidden="true"
              className={`grid size-6 shrink-0 place-items-center rounded-full text-[13px] font-bold text-white ${color}`}
            >
              {mark}
            </span>
            {s.name}
            {s.note && (
              <small className="ml-auto text-[13px] font-normal text-muted">
                {s.note}
              </small>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
