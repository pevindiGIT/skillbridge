import { Link } from "react-router";
import { Page, PageHeader } from "../components/ui/app";

const card = "rounded-2xl border border-line bg-white p-6";
const h2 = "mb-1 text-lg font-semibold";

const goalSkills = [
  { name: "Java", done: true },
  { name: "OOP", done: true },
  { name: "Spring Boot" },
  { name: "SQL" },
  { name: "REST APIs" },
];

const bySkill = [
  { name: "Java", value: 78, color: "bg-success" },
  { name: "OOP & design", value: 62, color: "bg-brand-blue" },
  { name: "SQL & databases", value: 40, color: "bg-brand-blue" },
  { name: "Spring Boot", value: 25, color: "bg-brand" },
  { name: "REST APIs", value: 18, color: "bg-brand" },
];

const steps = [
  {
    tag: "High priority",
    title: "Learn Spring Boot basics",
    text: "Biggest gap for your goal. About 3 weeks.",
    action: "Start lesson →",
    to: "/roadmap",
  },
  {
    tag: "Medium",
    title: "Practice SQL joins",
    text: "Raise database skills from 40% to 60%.",
    action: "View exercises →",
    to: "/roadmap",
  },
  {
    tag: "Project",
    title: "Build a REST API",
    text: "Apply Java and Spring Boot in a portfolio project.",
    action: "See project →",
    to: "/projects",
    green: true,
  },
];

export default function DashboardPage() {
  return (
    <Page width="max-w-[1180px]">
      <PageHeader
        title="Welcome back!"
        lead="Here is where you stand on your career path today."
      >
        <Link
          to="/skills"
          className="whitespace-nowrap rounded-[10px] bg-brand px-[18px] py-2.5 text-sm font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca]"
        >
          Update skills
        </Link>
      </PageHeader>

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
            Java Backend Developer
          </h3>
          <div className="relative flex flex-wrap gap-2">
            {goalSkills.map((s) => (
              <span
                key={s.name}
                className={`rounded-full border px-3 py-1 text-sm ${s.done ? "border-success text-green-300" : "border-[#475569] text-slate-300"}`}
              >
                {s.name}
              </span>
            ))}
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
              aria-label="Readiness 45 percent"
              className="grid size-[132px] shrink-0 place-items-center rounded-full bg-[conic-gradient(var(--color-brand)_45%,var(--color-line)_0)]"
            >
              <b className="grid size-[100px] place-items-center rounded-full bg-white text-[30px] font-bold">
                45%
              </b>
            </div>
            <div className="space-y-2 text-sm text-muted">
              <p>
                <span className="font-semibold text-success">+8%</span> since
                last month
              </p>
              <p>Target: 80% to apply for roles</p>
            </div>
          </div>
        </section>
      </div>

      <section
        aria-labelledby="overview"
        className={`${card} mb-5 grid gap-5 min-[1001px]:grid-cols-[1.5fr_1fr]`}
      >
        <div>
          <h2 id="overview" className={h2}>
            Skills overview
          </h2>
          <p className="text-sm text-muted">Readiness over the last 6 weeks</p>
          <ReadinessChart />
        </div>
        <div>
          <h2 className="mb-4 text-lg font-semibold">By skill</h2>
          <div className="space-y-4">
            {bySkill.map((s) => (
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
        </div>
      </section>

      <section aria-labelledby="next" className={card}>
        <h2 id="next" className={h2}>
          Recommended next steps
        </h2>
        <p className="text-sm text-muted">
          The fastest ways to close your biggest gaps
        </p>
        <div className="mt-4 grid gap-4 min-[1001px]:grid-cols-3">
          {steps.map((s) => (
            <div
              key={s.title}
              className="flex flex-col gap-1.5 rounded-xl border border-line p-4 transition-colors hover:border-brand"
            >
              <span
                className={`self-start rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.green ? "bg-green-100 text-success" : "bg-indigo-50 text-brand"}`}
              >
                {s.tag}
              </span>
              <h3 className="mt-1 text-base font-bold">{s.title}</h3>
              <p className="flex-1 text-sm text-muted">{s.text}</p>
              <Link to={s.to} className="text-sm font-semibold text-brand-blue">
                {s.action}
              </Link>
            </div>
          ))}
        </div>
      </section>
    </Page>
  );
}

function ReadinessChart() {
  // Point positions are copied from the design.
  const points = [156, 146, 130, 118, 104, 84].map((y, i) => ({
    x: 60 + i * 72,
    y,
  }));
  const line = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <svg
      viewBox="0 0 480 220"
      role="img"
      aria-label="Readiness rising from 22 to 45 percent over six weeks"
      className="mt-3 block h-auto w-full fill-muted text-xs"
    >
      {[80, 60, 40, 20].map((v, i) => (
        <g key={v}>
          <line
            x1="40"
            x2="470"
            y1={20 + i * 50}
            y2={20 + i * 50}
            className="stroke-line"
          />
          <text x="8" y={24 + i * 50}>
            {v}%
          </text>
        </g>
      ))}
      <polygon points={`${line} 420,170 60,170`} className="fill-brand/10" />
      <polyline
        points={line}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-brand"
      />
      {points.map((p, i) => (
        <g key={p.x}>
          <circle
            cx={p.x}
            cy={p.y}
            r="5"
            strokeWidth="3"
            className="fill-white stroke-brand"
          />
          <text x={p.x} y="198" textAnchor="middle">
            W{i + 1}
          </text>
        </g>
      ))}
      <text x="420" y="70" textAnchor="middle" className="fill-brand font-semibold">
        45%
      </text>
    </svg>
  );
}
