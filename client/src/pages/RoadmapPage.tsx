import { useState, type CSSProperties } from "react";
import { Bell, Page, PageHeader } from "../components/ui/app";

type Status = "done" | "current" | "todo";

const steps = [
  {
    title: "HTML Fundamentals",
    duration: "2 weeks",
    topics: ["HTML Structure", "Forms and Elements"],
  },
  {
    title: "CSS Fundamentals",
    duration: "3 weeks",
    topics: ["Flexbox and Grid", "Responsive Design"],
  },
  {
    title: "JavaScript",
    duration: "6 weeks",
    topics: ["Variables and Functions", "DOM Manipulation"],
  },
  {
    title: "React",
    duration: "5 weeks",
    topics: ["Components and Props", "Hooks and State"],
  },
];

const styles = {
  done: {
    mark: "✓",
    dot: "border-success bg-success text-white",
    line: "before:bg-success",
    card: "border-line",
    bullet: "bg-success",
    button: "cursor-default border-transparent bg-green-100 text-success",
    action: "Completed",
  },
  current: {
    mark: "●",
    dot: "border-brand bg-brand text-white ring-6 ring-brand/20",
    line: "before:bg-line",
    card: "border-brand shadow-[0_8px_24px_rgba(79,70,229,0.1)]",
    bullet: "bg-brand",
    button:
      "cursor-pointer border-transparent bg-brand text-white hover:-translate-y-px hover:bg-[#4338ca]",
    action: "Mark as completed",
  },
  todo: {
    mark: "○",
    dot: "border-line bg-white text-muted",
    line: "before:bg-line",
    card: "border-line",
    bullet: "bg-slate-400",
    button: "cursor-pointer border-brand bg-white text-brand hover:bg-indigo-50",
    action: "Start learning",
  },
};

/** Completing the current step moves "current" to the first step not started. */
function advance(statuses: Status[], i: number) {
  if (statuses[i] === "todo") return statuses.with(i, "current");
  const next = statuses.with(i, "done");
  const upcoming = next.indexOf("todo");
  return upcoming === -1 || next.includes("current")
    ? next
    : next.with(upcoming, "current");
}

export default function RoadmapPage() {
  const [statuses, setStatuses] = useState<Status[]>([
    "done",
    "done",
    "current",
    "todo",
  ]);
  const done = statuses.filter((s) => s === "done").length;
  const percent = Math.round((done / steps.length) * 100);

  return (
    <Page width="max-w-[900px]">
      <PageHeader
        title="Learning roadmap"
        lead="Follow these steps in order to reach your goal."
      >
        <Bell />
      </PageHeader>

      <section
        aria-label="Roadmap summary"
        className="relative mb-8 overflow-hidden rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] p-7 text-white"
      >
        <div className="pointer-events-none absolute -right-[60px] -top-[80px] size-[280px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.6),transparent_70%)]" />
        <div className="relative">
          <div className="mb-6 flex flex-wrap gap-6 min-[761px]:gap-10">
            {[
              ["Career goal", "Frontend Developer"],
              ["Estimated duration", "4 months"],
            ].map(([label, value]) => (
              <div key={label}>
                <small className="block text-sm text-slate-400">{label}</small>
                <b className="text-2xl font-semibold leading-[1.3]">{value}</b>
              </div>
            ))}
          </div>
          <div className="mb-2 flex justify-between text-sm text-slate-300">
            <span>Overall roadmap progress</span>
            <b className="text-base text-white">{percent}%</b>
          </div>
          <div
            role="progressbar"
            aria-label="Overall roadmap progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            className="h-2.5 overflow-hidden rounded-full bg-white/15"
          >
            <div
              style={{ "--progress": `${percent}%` } as CSSProperties}
              className="h-full w-(--progress) rounded-full bg-linear-to-r from-brand to-brand-blue transition-[width] duration-500 starting:w-0"
            />
          </div>
        </div>
      </section>

      <h2 className="mb-4 text-lg font-semibold">Your learning journey</h2>
      <ol>
        {steps.map((step, i) => {
          const status = statuses[i];
          const s = styles[status];
          return (
            <li
              key={step.title}
              className={`relative grid grid-cols-[36px_1fr] gap-3 pb-5 before:absolute before:-bottom-1 before:left-[17px] before:top-9 before:w-0.5 last:pb-0 last:before:hidden min-[761px]:grid-cols-[44px_1fr] min-[761px]:gap-4 min-[761px]:before:left-[21px] min-[761px]:before:top-11 ${s.line}`}
            >
              <div
                aria-hidden="true"
                className={`relative z-10 grid size-9 place-items-center rounded-full border-2 text-[15px] font-bold transition-all min-[761px]:size-11 min-[761px]:text-lg ${s.dot}`}
              >
                {s.mark}
              </div>
              <div
                className={`rounded-2xl border bg-white p-4 min-[761px]:px-6 min-[761px]:py-5 ${s.card}`}
              >
                <div className="mb-2.5 flex flex-col gap-0.5 min-[761px]:flex-row min-[761px]:items-baseline min-[761px]:justify-between min-[761px]:gap-3">
                  <h3 className="text-xl font-semibold leading-[1.2] min-[761px]:text-2xl">
                    <span className="mr-2 font-medium text-muted">
                      {String(i + 1).padStart(2, "0")}.
                    </span>
                    {step.title}
                  </h3>
                  <span className="whitespace-nowrap text-sm text-muted">
                    {step.duration}
                  </span>
                </div>
                <ul className="mb-[18px] grid gap-1.5">
                  {step.topics.map((t) => (
                    <li
                      key={t}
                      className="flex items-center gap-2.5 text-muted"
                    >
                      <span
                        aria-hidden="true"
                        className={`size-1.5 shrink-0 rounded-full ${s.bullet}`}
                      />
                      {t}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={status === "done"}
                  onClick={() => setStatuses(advance(statuses, i))}
                  className={`h-[42px] rounded-[10px] border px-5 text-[15px] font-semibold transition ${s.button}`}
                >
                  {s.action}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {done === steps.length && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-green-100 px-5 py-4 text-center font-semibold text-success"
        >
          You finished the roadmap. Check your skills and run a new analysis.
        </p>
      )}
    </Page>
  );
}
