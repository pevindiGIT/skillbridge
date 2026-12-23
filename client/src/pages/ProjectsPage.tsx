import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { SelectField } from "../components/ui/form";
import { inputClass } from "../components/ui/formStyles";
import { LoadError, Loading, NoCareer } from "../components/ui/state";
import { useToast } from "../components/ui/useToast";
import { api } from "../lib/api";
import { isNoCareer, useApi } from "../lib/useApi";

type Difficulty = "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
type Status = "NOT_STARTED" | "IN_PROGRESS" | "COMPLETED";
type Project = {
  id: number;
  title: string;
  description: string;
  difficulty: Difficulty;
  estimatedHours: number | null;
  status: Status;
  onRoadmap: boolean;
};

const difficultyNames: Record<Difficulty, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
};
const levelStyles: Record<string, string> = {
  Beginner: "bg-green-100 text-success",
  Intermediate: "bg-blue-100 text-brand-blue",
  Advanced: "bg-amber-100 text-amber-700",
};
const colors: Record<Difficulty, string> = {
  BEGINNER: "bg-success",
  INTERMEDIATE: "bg-brand-blue",
  ADVANCED: "bg-brand",
};

const primary =
  "h-11 cursor-pointer rounded-[10px] bg-brand px-5 font-semibold text-white transition-colors hover:bg-[#4338ca]";

function Tags({ project: p }: { project: Project }) {
  if (!p.onRoadmap && p.status !== "IN_PROGRESS") return null;
  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {p.onRoadmap && (
        <span className="rounded-full bg-indigo-50 px-3 py-0.5 text-[13px] font-medium text-brand">
          On your roadmap
        </span>
      )}
      {p.status === "IN_PROGRESS" && (
        <span className="rounded-full bg-amber-100 px-3 py-0.5 text-[13px] font-medium text-amber-700">
          In progress
        </span>
      )}
    </div>
  );
}

export default function ProjectsPage() {
  const { data, error, loading, reload } = useApi<{ projects: Project[] }>("/api/me/projects/recommendations");
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  // Statuses changed on this page, until the next load returns them from the API.
  const [changed, setChanged] = useState<Record<number, Status>>({});
  const [busy, setBusy] = useState(false);
  const [message, notify] = useToast();

  const projects = (data?.projects ?? [])
    .map((p) => ({ ...p, status: changed[p.id] ?? p.status }))
    .filter((p) => p.status !== "COMPLETED");
  const open = projects.find((p) => p.id === openId) ?? null;

  const term = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (!level || difficultyNames[p.difficulty] === level) &&
      `${p.title} ${p.description}`.toLowerCase().includes(term),
  );

  async function setStatus(p: Project, status: Status) {
    setBusy(true);
    try {
      await api(`/api/me/projects/${p.id}`, "PUT", { status });
      setChanged((c) => ({ ...c, [p.id]: status }));
      if (status === "COMPLETED") setOpenId(null);
      notify(status === "COMPLETED" ? `${p.title} completed` : `${p.title} started`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not update the project.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Page width="max-w-[1000px]">
      <PageHeader
        title="Project recommendations"
        lead="Practise your skills with practical projects."
      >
        <Bell />
      </PageHeader>
      {loading && <Loading />}
      {isNoCareer(error) ? <NoCareer /> : error && <LoadError error={error} onRetry={reload} />}
      {data && (
        <>
      <section
        aria-label="Search and filters"
        className="mb-2 flex flex-col gap-4 rounded-2xl border border-line bg-white px-6 py-5 min-[761px]:flex-row min-[761px]:items-end"
      >
        <div className="flex-1">
          <label htmlFor="search" className="mb-1.5 block text-sm font-semibold">
            Search projects
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>
        <div className="min-[761px]:w-[200px]">
          <SelectField
            label="Difficulty"
            name="difficulty"
            placeholder="All"
            options={Object.values(difficultyNames)}
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          />
        </div>
      </section>

      <div className="mb-3.5 mt-6 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Recommended projects</h2>
        <span className="text-sm text-muted">
          {shown.length} {shown.length === 1 ? "project" : "projects"}
        </span>
      </div>

      <div className="grid gap-5 min-[761px]:grid-cols-2">
        {shown.map((p) => (
          <article
            key={p.id}
            className="flex flex-col rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-[3px] hover:border-brand"
          >
            <div
              aria-hidden="true"
              className={`mb-3.5 grid size-[42px] place-items-center rounded-xl text-[19px] text-white ${colors[p.difficulty]}`}
            >
              ❐
            </div>
            <h3 className="mb-1.5 text-2xl font-semibold leading-[1.2]">
              {p.title}
            </h3>
            <Tags project={p} />
            <div className="mb-5 flex-1">
              <span
                className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${levelStyles[difficultyNames[p.difficulty]]}`}
              >
                {difficultyNames[p.difficulty]}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpenId(p.id)}
              className={primary}
            >
              View details
            </button>
          </article>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="py-12 text-center text-muted">
          {projects.length === 0
            ? "No recommended projects right now. Finished projects are listed on the Progress page."
            : "No projects match your search. Try another keyword or difficulty."}
        </p>
      )}

      {open && (
        <ProjectDialog
          project={open}
          busy={busy}
          onAction={() => setStatus(open, open.status === "IN_PROGRESS" ? "COMPLETED" : "IN_PROGRESS")}
          onClose={() => setOpenId(null)}
        />
      )}
        </>
      )}
      <Toast message={message} />
    </Page>
  );
}

/** Native modal dialog: Escape, focus trapping and focus return come free. */
function ProjectDialog({
  project: p,
  busy,
  onAction,
  onClose,
}: {
  project: Project;
  busy: boolean;
  onAction: () => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="project-title"
      onClose={onClose}
      // A click on the dialog itself, not its content, is a backdrop click.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-[calc(100%-40px)] max-w-[520px] rounded-[20px] bg-white text-ink backdrop:bg-navy/60"
    >
      <div className="relative px-5 py-6 min-[761px]:p-8">
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute right-4 top-4 size-9 cursor-pointer rounded-lg bg-surface text-lg text-muted hover:bg-line hover:text-ink"
        >
          ✕
        </button>
        <h3 id="project-title" className="mb-1.5 pr-10 text-2xl font-bold">
          {p.title}
        </h3>
        <p className="mb-3.5 text-muted">{p.description}</p>
        <Tags project={p} />
        <dl className="mt-4 flex gap-6 font-bold">
          <div>
            <dt className="text-sm font-normal text-muted">Level</dt>
            <dd>{difficultyNames[p.difficulty]}</dd>
          </div>
          <div>
            <dt className="text-sm font-normal text-muted">Estimated time</dt>
            <dd>{p.estimatedHours ? `${p.estimatedHours} hours` : "Not set"}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={onAction}
          disabled={busy}
          className={`${primary} mt-6 w-full disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {busy ? "Saving…" : p.status === "IN_PROGRESS" ? "Mark as completed" : "Start project"}
        </button>
      </div>
    </dialog>
  );
}
