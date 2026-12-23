import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { inputClass } from "../components/ui/formStyles";
import { LoadError, Loading } from "../components/ui/state";
import { useToast } from "../components/ui/useToast";
import { api } from "../lib/api";
import { useApi } from "../lib/useApi";

const filters = [
  { id: "all", label: "All" },
  { id: "dev", label: "Development" },
  { id: "test", label: "Testing" },
  { id: "data", label: "Data" },
];

type Career = { id: number; name: string; slug: string; description: string | null };
type Requirement = { skill: { name: string } };

// Presentation only: the API has no category, icon or colour for a career.
const meta: Record<string, { category: string; icon: string; color: string }> = {
  "frontend-developer": { category: "dev", icon: "◧", color: "bg-brand" },
  "backend-developer": { category: "dev", icon: "⛁", color: "bg-brand-blue" },
  "full-stack-developer": { category: "dev", icon: "◫", color: "bg-brand" },
  "qa-engineer": { category: "test", icon: "✓", color: "bg-success" },
  "devops-engineer": { category: "dev", icon: "☁", color: "bg-brand-blue" },
  "data-analyst": { category: "data", icon: "▤", color: "bg-brand" },
};
const fallback = { category: "dev", icon: "◆", color: "bg-brand" };

export default function CareersPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [chosen, setChosen] = useState<number | null | undefined>(undefined);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [skills, setSkills] = useState<Record<number, string[]>>({});
  const [message, notify] = useToast();
  const list = useApi<{ careers: Career[] }>("/api/careers");
  const current = useApi<{ career: { id: number } | null }>("/api/me/career");
  const loadedCareers = list.data?.careers;
  const careers = loadedCareers ?? [];
  const selected = chosen === undefined ? (current.data?.career?.id ?? null) : chosen;

  // The list endpoint has no skills, so each career's top required skills come from its own endpoint.
  useEffect(() => {
    if (!loadedCareers?.length) return;
    let cancelled = false;
    Promise.all(
      loadedCareers.map((c) =>
        api<{ skills: Requirement[] }>(`/api/careers/${c.id}/skills`).then((r) => [c.id, r.skills.slice(0, 4).map((x) => x.skill.name)] as const),
      ),
    )
      .then((rows) => !cancelled && setSkills(Object.fromEntries(rows)))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [loadedCareers]);

  async function select(c: Career) {
    setBusyId(c.id);
    try {
      await api("/api/me/career", "PUT", { careerId: c.id });
      setChosen(c.id);
      notify(`${c.name} set as your career goal`);
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save your career goal.");
    } finally {
      setBusyId(null);
    }
  }

  const term = query.trim().toLowerCase();
  const shown = careers.filter(
    (c) =>
      (filter === "all" || (meta[c.slug] ?? fallback).category === filter) &&
      [c.name, c.description ?? "", ...(skills[c.id] ?? [])].join(" ").toLowerCase().includes(term),
  );

  return (
    <Page width="max-w-[1100px]">
      <PageHeader
        title="Explore careers"
        lead="Discover the right career path for you."
      >
        <Bell />
      </PageHeader>

      <section
        aria-label="Search and filters"
        className="mb-5 rounded-2xl border border-line bg-white px-6 py-5"
      >
        <div className="relative mb-4">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search career paths"
            aria-label="Search career paths"
            className={`${inputClass} pl-10`}
          />
        </div>
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap gap-2"
        >
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className="cursor-pointer rounded-full border border-line bg-white px-[18px] py-1.5 text-sm font-medium text-muted transition-colors hover:border-brand hover:text-brand aria-pressed:border-brand aria-pressed:bg-brand aria-pressed:text-white"
            >
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <div className="mb-3.5 mt-7 flex items-baseline justify-between">
        <h2 className="text-lg font-semibold">Available careers</h2>
        <span className="text-sm text-muted">
          {shown.length} {shown.length === 1 ? "career" : "careers"}
        </span>
      </div>

      {list.loading && <Loading />}
      {list.error && <LoadError error={list.error} onRetry={list.reload} />}
      <div className="grid gap-5 min-[761px]:grid-cols-2">
        {shown.map((c) => {
          const isSelected = selected === c.id;
          const m = meta[c.slug] ?? fallback;
          return (
            <article
              key={c.id}
              className={`flex flex-col rounded-2xl border bg-white p-6 transition hover:-translate-y-[3px] ${isSelected ? "border-success ring-1 ring-success" : "border-line hover:border-brand"}`}
            >
              <div
                aria-hidden="true"
                className={`mb-3.5 grid size-[42px] place-items-center rounded-xl text-[19px] text-white ${m.color}`}
              >
                {m.icon}
              </div>
              <h3 className="mb-1.5 text-2xl font-semibold leading-[1.2]">
                {c.name}
              </h3>
              <p className="mb-3.5 text-sm text-muted">{c.description}</p>
              <div className="mb-[22px] flex flex-1 flex-wrap content-start gap-1.5">
                {(skills[c.id] ?? []).map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-indigo-50 px-3 py-0.5 text-[13px] font-medium text-brand"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <button
                type="button"
                aria-pressed={isSelected}
                disabled={busyId !== null}
                onClick={() => select(c)}
                className={`h-11 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 rounded-[10px] font-semibold text-white transition-colors ${isSelected ? "bg-success" : "bg-brand hover:bg-[#4338ca]"}`}
              >
                {busyId === c.id ? "Saving…" : isSelected ? "Selected ✓" : "Select career"}
              </button>
            </article>
          );
        })}
      </div>
      {!list.loading && !list.error && shown.length === 0 && (
        <p className="py-12 text-center text-muted">
          No careers match your search. Try another keyword or category.
        </p>
      )}
      <Toast message={message} />
    </Page>
  );
}
