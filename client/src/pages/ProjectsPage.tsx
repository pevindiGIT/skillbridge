import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Bell, Page, PageHeader } from "../components/ui/app";
import { SelectField } from "../components/ui/form";
import { inputClass } from "../components/ui/formStyles";

const projects = [
  {
    name: "Personal Portfolio",
    text: "Build a site that introduces you, shows your work and how to contact you.",
    skills: ["HTML", "CSS"],
    level: "Beginner",
    time: "1 to 2 weeks",
    color: "bg-brand",
    icon: "◧",
    practise: [
      "Semantic page structure",
      "Layout with Flexbox",
      "Responsive design for phones",
    ],
  },
  {
    name: "To-do List Application",
    text: "Create a task list where you can add, complete and delete tasks.",
    skills: ["JavaScript"],
    level: "Beginner",
    time: "1 week",
    color: "bg-success",
    icon: "✓",
    practise: [
      "DOM manipulation",
      "Handling events",
      "Saving data in the browser",
    ],
  },
  {
    name: "Weather App",
    text: "Show the weather for any city by fetching data from a public weather API.",
    skills: ["JavaScript", "API"],
    level: "Intermediate",
    time: "2 weeks",
    color: "bg-brand-blue",
    icon: "☁",
    practise: [
      "Fetching data with async code",
      "Handling loading and error states",
      "Showing API data in the UI",
    ],
  },
  {
    name: "E-commerce UI",
    text: "Design a shop front with a product list, product page and cart.",
    skills: ["React", "CSS"],
    level: "Intermediate",
    time: "3 to 4 weeks",
    color: "bg-brand",
    icon: "▤",
    practise: ["Components and props", "State with hooks", "Building a cart"],
  },
];

type Project = (typeof projects)[number];

const levelStyles: Record<string, string> = {
  Beginner: "bg-green-100 text-success",
  Intermediate: "bg-blue-100 text-brand-blue",
};

const primary =
  "h-11 cursor-pointer rounded-[10px] bg-brand px-5 font-semibold text-white transition-colors hover:bg-[#4338ca]";

function Tags({ skills }: { skills: string[] }) {
  return (
    <div className="mb-3 flex flex-wrap gap-1.5">
      {skills.map((s) => (
        <span
          key={s}
          className="rounded-full bg-indigo-50 px-3 py-0.5 text-[13px] font-medium text-brand"
        >
          {s}
        </span>
      ))}
    </div>
  );
}

export default function ProjectsPage() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("");
  const [open, setOpen] = useState<Project | null>(null);

  const term = query.trim().toLowerCase();
  const shown = projects.filter(
    (p) =>
      (!level || p.level === level) &&
      [p.name, p.text, ...p.skills].join(" ").toLowerCase().includes(term),
  );

  return (
    <Page width="max-w-[1000px]">
      <PageHeader
        title="Project recommendations"
        lead="Practise your skills with practical projects."
      >
        <Bell />
      </PageHeader>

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
            options={Object.keys(levelStyles)}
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
            key={p.name}
            className="flex flex-col rounded-2xl border border-line bg-white p-6 transition hover:-translate-y-[3px] hover:border-brand"
          >
            <div
              aria-hidden="true"
              className={`mb-3.5 grid size-[42px] place-items-center rounded-xl text-[19px] text-white ${p.color}`}
            >
              {p.icon}
            </div>
            <h3 className="mb-1.5 text-2xl font-semibold leading-[1.2]">
              {p.name}
            </h3>
            <Tags skills={p.skills} />
            <div className="mb-5 flex-1">
              <span
                className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${levelStyles[p.level]}`}
              >
                {p.level}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(p)}
              className={primary}
            >
              View details
            </button>
          </article>
        ))}
      </div>
      {shown.length === 0 && (
        <p className="py-12 text-center text-muted">
          No projects match your search. Try another keyword or difficulty.
        </p>
      )}

      {open && <ProjectDialog project={open} onClose={() => setOpen(null)} />}
    </Page>
  );
}

/** Native modal dialog: Escape, focus trapping and focus return come free. */
function ProjectDialog({
  project: p,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [started, setStarted] = useState(false);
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
          {p.name}
        </h3>
        <p className="mb-3.5 text-muted">{p.text}</p>
        <Tags skills={p.skills} />
        <h4 className="mb-2 mt-5 font-bold">What you will practise</h4>
        <ul className="list-disc space-y-1 pl-5 text-muted">
          {p.practise.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <dl className="mt-4 flex gap-6 font-bold">
          <div>
            <dt className="text-sm font-normal text-muted">Level</dt>
            <dd>{p.level}</dd>
          </div>
          <div>
            <dt className="text-sm font-normal text-muted">Estimated time</dt>
            <dd>{p.time}</dd>
          </div>
        </dl>
        <button
          type="button"
          onClick={() => setStarted(true)}
          className={`${primary} mt-6 w-full`}
        >
          {started ? "Project started ✓" : "Start project"}
        </button>
      </div>
    </dialog>
  );
}
