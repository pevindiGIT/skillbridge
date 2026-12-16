import { Search } from "lucide-react";
import { useState } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { inputClass } from "../components/ui/formStyles";
import { useToast } from "../components/ui/useToast";

const filters = [
  { id: "all", label: "All" },
  { id: "dev", label: "Development" },
  { id: "test", label: "Testing" },
  { id: "data", label: "Data" },
];

const careers = [
  {
    title: "Frontend Developer",
    category: "dev",
    icon: "◧",
    color: "bg-brand",
    text: "Build the screens people see and use.",
    skills: ["React", "HTML", "CSS", "JavaScript"],
  },
  {
    title: "Backend Developer",
    category: "dev",
    icon: "⛁",
    color: "bg-brand-blue",
    text: "Build the servers, data and logic behind apps.",
    skills: ["Node.js", "Java", "SQL", "APIs"],
  },
  {
    title: "Full Stack Developer",
    category: "dev",
    icon: "◫",
    color: "bg-brand",
    text: "Work across the whole application.",
    skills: ["Frontend", "Backend"],
  },
  {
    title: "QA Engineer",
    category: "test",
    icon: "✓",
    color: "bg-success",
    text: "Keep software reliable before it ships.",
    skills: ["Testing", "Automation"],
  },
  {
    title: "DevOps Engineer",
    category: "dev",
    icon: "☁",
    color: "bg-brand-blue",
    text: "Automate how software is built and deployed.",
    skills: ["Docker", "Cloud", "CI/CD"],
  },
  {
    title: "Data Analyst",
    category: "data",
    icon: "▤",
    color: "bg-brand",
    text: "Turn data into answers for decisions.",
    skills: ["SQL", "Python", "Power BI"],
  },
];

export default function CareersPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState("");
  const [message, notify] = useToast();

  const term = query.trim().toLowerCase();
  const shown = careers.filter(
    (c) =>
      (filter === "all" || c.category === filter) &&
      [c.title, c.text, ...c.skills].join(" ").toLowerCase().includes(term),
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

      <div className="grid gap-5 min-[761px]:grid-cols-2">
        {shown.map((c) => {
          const isSelected = selected === c.title;
          return (
            <article
              key={c.title}
              className={`flex flex-col rounded-2xl border bg-white p-6 transition hover:-translate-y-[3px] ${isSelected ? "border-success ring-1 ring-success" : "border-line hover:border-brand"}`}
            >
              <div
                aria-hidden="true"
                className={`mb-3.5 grid size-[42px] place-items-center rounded-xl text-[19px] text-white ${c.color}`}
              >
                {c.icon}
              </div>
              <h3 className="mb-1.5 text-2xl font-semibold leading-[1.2]">
                {c.title}
              </h3>
              <p className="mb-3.5 text-sm text-muted">{c.text}</p>
              <div className="mb-[22px] flex flex-1 flex-wrap content-start gap-1.5">
                {c.skills.map((s) => (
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
                onClick={() => {
                  setSelected(c.title);
                  notify(`${c.title} set as your career goal`);
                }}
                className={`h-11 cursor-pointer rounded-[10px] font-semibold text-white transition-colors ${isSelected ? "bg-success" : "bg-brand hover:bg-[#4338ca]"}`}
              >
                {isSelected ? "Selected ✓" : "Select career"}
              </button>
            </article>
          );
        })}
      </div>
      {shown.length === 0 && (
        <p className="py-12 text-center text-muted">
          No careers match your search. Try another keyword or category.
        </p>
      )}
      <Toast message={message} />
    </Page>
  );
}
