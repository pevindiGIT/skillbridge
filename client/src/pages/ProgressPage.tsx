import { Bell, Page, PageHeader } from "../components/ui/app";

const card = "mb-5 rounded-2xl border border-line bg-white p-6";

const weeks = [3, 4, 5, 3, 4, 5];
const totalHours = weeks.reduce((sum, h) => sum + h, 0);

const skills = [
  { name: "HTML", value: 100, color: "bg-success" },
  { name: "CSS", value: 60, color: "bg-brand-blue" },
  { name: "JavaScript", value: 40, color: "bg-brand" },
];

const projects = [
  { name: "Personal Portfolio", tech: "HTML, CSS" },
  { name: "To-do List Application", tech: "JavaScript" },
  { name: "Weather App", tech: "JavaScript, API" },
];

const stats = [
  { icon: "➜", color: "bg-brand", value: "60%", label: "Roadmap progress" },
  { icon: "✦", color: "bg-brand-blue", value: 5, label: "Skills improved" },
  {
    icon: "❐",
    color: "bg-success",
    value: projects.length,
    label: "Projects completed",
  },
  { icon: "◷", color: "bg-brand", value: totalHours, label: "Learning hours" },
];

export default function ProgressPage() {
  return (
    <Page width="max-w-[1000px]">
      <PageHeader
        title="My progress"
        lead="Track your career development journey."
      >
        <Bell />
      </PageHeader>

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
        <p className="mb-4 text-sm text-muted">Hours you studied each week</p>
        <div className="overflow-x-auto">
          <ActivityChart />
        </div>
      </section>

      <section aria-labelledby="development" className={card}>
        <h2 id="development" className="mb-1 text-lg font-semibold">
          Skill development
        </h2>
        <p className="mb-4 text-sm text-muted">
          How far you have come in each skill
        </p>
        <div className="space-y-4">
          {skills.map((s) => (
            <div key={s.name}>
              <div className="mb-1.5 flex justify-between text-sm font-medium">
                <span>{s.name}</span>
                <span className="text-muted">{s.value}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${s.color}`}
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
        <ul className="grid gap-2.5">
          {projects.map((p) => (
            <li
              key={p.name}
              className="flex items-center gap-3 rounded-[10px] bg-surface px-3.5 py-3 font-medium"
            >
              <span
                aria-hidden="true"
                className="grid size-6 shrink-0 place-items-center rounded-full bg-success text-[13px] font-bold text-white"
              >
                ✓
              </span>
              {p.name}
              <small className="ml-auto text-[13px] font-normal text-muted">
                {p.tech}
              </small>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}

function ActivityChart() {
  const y = (hours: number) => 200 - (180 * hours) / 6;

  return (
    <svg
      viewBox="0 0 520 240"
      role="img"
      aria-label={`Weekly learning hours: ${weeks.join(", ")}`}
      className="block h-auto w-full min-w-[420px] fill-muted text-xs"
    >
      {[0, 2, 4, 6].map((t) => (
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
              {hours}h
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
