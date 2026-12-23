import { useState, type CSSProperties } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { LoadError, Loading, NoCareer } from "../components/ui/state";
import { useToast } from "../components/ui/useToast";
import { api } from "../lib/api";
import { isNoCareer, useApi } from "../lib/useApi";

type Status = "done" | "current" | "todo";
type ApiStatus = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
type Item = {
  id: number;
  order: number;
  title: string;
  description: string | null;
  status: ApiStatus;
  estimatedHours: number | null;
};
type Roadmap = { career: { name: string }; items: Item[] };

const fromApi: Record<ApiStatus, Status> = { NOT_STARTED: "todo", IN_PROGRESS: "current", COMPLETED: "done" };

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

export default function RoadmapPage() {
  const { data, error, loading, reload } = useApi<{ roadmap: Roadmap }>("/api/me/roadmap");
  // Statuses changed on this page, until the next load returns them from the API.
  const [changed, setChanged] = useState<Record<number, ApiStatus>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [message, notify] = useToast();

  const header = (
    <PageHeader
      title="Learning roadmap"
      lead="Follow these steps in order to reach your goal."
    >
      <Bell />
    </PageHeader>
  );
  if (loading || error || !data) {
    return (
      <Page width="max-w-[900px]">
        {header}
        {loading && <Loading />}
        {isNoCareer(error) ? <NoCareer /> : error && <LoadError error={error} onRetry={reload} />}
      </Page>
    );
  }

  const { roadmap } = data;
  const steps = roadmap.items.map((item) => ({ ...item, status: fromApi[changed[item.id] ?? item.status] }));
  const done = steps.filter((s) => s.status === "done").length;
  const percent = steps.length ? Math.round((done / steps.length) * 100) : 0;

  async function move(id: number, to: ApiStatus) {
    setBusyId(id);
    try {
      await api(`/api/me/roadmap/items/${id}`, "PATCH", { status: to });
      setChanged((c) => ({ ...c, [id]: to }));
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update this step.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Page width="max-w-[900px]">
      {header}

      <section
        aria-label="Roadmap summary"
        className="relative mb-8 overflow-hidden rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] p-7 text-white"
      >
        <div className="pointer-events-none absolute -right-[60px] -top-[80px] size-[280px] bg-[radial-gradient(closest-side,rgba(79,70,229,0.6),transparent_70%)]" />
        <div className="relative">
          <div className="mb-6 flex flex-wrap gap-6 min-[761px]:gap-10">
            {[
              ["Career goal", roadmap.career.name],
              ["Steps to complete", String(steps.length)],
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
      {steps.length === 0 && (
        <p className="rounded-2xl border border-line bg-white px-6 py-10 text-center text-muted">
          Your roadmap is empty because you already meet every requirement for this career.
        </p>
      )}
      <ol>
        {steps.map((step, i) => {
          const status = step.status;
          const s = styles[status];
          return (
            <li
              key={step.id}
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
                  {step.estimatedHours && (
                    <span className="whitespace-nowrap text-sm text-muted">
                      {step.estimatedHours} hours
                    </span>
                  )}
                </div>
                <ul className="mb-[18px] grid gap-1.5">
                  {(step.description ? [step.description] : []).map((t) => (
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
                  disabled={status === "done" || busyId === step.id}
                  onClick={() => move(step.id, status === "todo" ? "IN_PROGRESS" : "COMPLETED")}
                  className={`h-[42px] rounded-[10px] border px-5 text-[15px] font-semibold transition ${s.button}`}
                >
                  {s.action}
                </button>
              </div>
            </li>
          );
        })}
      </ol>
      {steps.length > 0 && done === steps.length && (
        <p
          role="status"
          className="mt-6 rounded-xl bg-green-100 px-5 py-4 text-center font-semibold text-success"
        >
          You finished the roadmap. Check your skills and run a new analysis.
        </p>
      )}
      <Toast message={message} />
    </Page>
  );
}
