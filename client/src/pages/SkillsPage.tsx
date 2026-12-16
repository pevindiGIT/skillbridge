import { Search } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { Field, SelectField } from "../components/ui/form";
import { inputClass } from "../components/ui/formStyles";
import { useToast } from "../components/ui/useToast";
import { collectErrors } from "../components/ui/validate";

const categories = [
  "Frontend",
  "Backend",
  "Database",
  "Tools",
  "Testing",
  "Other",
];

const levelStyles: Record<string, string> = {
  Beginner: "bg-slate-100 text-muted",
  Basic: "bg-blue-100 text-brand-blue",
  Intermediate: "bg-indigo-50 text-brand",
  Advanced: "bg-green-100 text-success",
};

type Skill = {
  id: number;
  name: string;
  category: string;
  level: string;
  experience: string;
};

const initialSkills: Skill[] = [
  ["HTML", "Frontend", "Advanced", "2 years"],
  ["CSS", "Frontend", "Basic", "1 year"],
  ["JavaScript", "Frontend", "Basic", "1 year"],
  ["React", "Frontend", "Beginner", "3 months"],
  ["Git", "Tools", "Intermediate", "1 year"],
].map(([name, category, level, experience], id) => ({
  id,
  name,
  category,
  level,
  experience,
}));

const mini =
  "h-[34px] cursor-pointer rounded-lg border px-3.5 text-sm font-medium transition-colors";

export default function SkillsPage() {
  const [skills, setSkills] = useState(initialSkills);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Skill | null>(null);
  // Changes on every reset so the form remounts with fresh default values.
  const [formKey, setFormKey] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [message, notify] = useToast();
  const formCard = useRef<HTMLElement>(null);
  const nextId = useRef(initialSkills.length);

  // "Sure?" reverts to "Delete" after 3 seconds.
  useEffect(() => {
    if (confirmId === null) return;
    const timer = setTimeout(() => setConfirmId(null), 3000);
    return () => clearTimeout(timer);
  }, [confirmId]);

  const term = query.trim().toLowerCase();
  const shown = skills.filter((s) =>
    `${s.name} ${s.category}`.toLowerCase().includes(term),
  );

  function goToForm() {
    formCard.current?.scrollIntoView({ behavior: "smooth" });
    // Wait for a remounted form before focusing its first field.
    requestAnimationFrame(() =>
      formCard.current?.querySelector("input")?.focus({ preventScroll: true }),
    );
  }

  function reset(skill: Skill | null = null) {
    setEditing(skill);
    setErrors({});
    setFormKey((k) => k + 1);
  }

  function onDelete(skill: Skill) {
    if (confirmId !== skill.id) return setConfirmId(skill.id);
    setSkills(skills.filter((s) => s.id !== skill.id));
    setConfirmId(null);
    if (editing?.id === skill.id) reset();
    notify(`${skill.name} deleted`);
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const value = (key: string) => String(data.get(key) ?? "").trim();
    const found = collectErrors(e.currentTarget, {
      skillName: !value("skillName") && "Enter a skill name.",
      category: !value("category") && "Select a category.",
      level: !value("level") && "Select a level.",
    });
    if (Object.keys(found).length) return setErrors(found);

    const skill = {
      id: editing?.id ?? nextId.current++,
      name: value("skillName"),
      category: value("category"),
      level: value("level"),
      experience: value("experience"),
    };
    setSkills(
      editing
        ? skills.map((s) => (s.id === skill.id ? skill : s))
        : [...skills, skill],
    );
    notify(`${skill.name} ${editing ? "updated" : "added"}`);
    setQuery("");
    reset();
  }

  return (
    <Page width="max-w-[1000px]">
      <PageHeader title="My skills" lead="Manage your current technical skills.">
        <Bell />
      </PageHeader>

      <div className="mb-5 flex flex-col gap-3 min-[761px]:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search skills"
            aria-label="Search skills"
            className={`${inputClass} bg-white pl-10`}
          />
        </div>
        <button
          type="button"
          onClick={goToForm}
          className="h-[46px] cursor-pointer whitespace-nowrap rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca]"
        >
          + Add skill
        </button>
      </div>

      <section
        aria-labelledby="current"
        className="mb-6 overflow-hidden rounded-2xl border border-line bg-white"
      >
        <div className="flex items-baseline justify-between px-6 pb-3 pt-5">
          <h2 id="current" className="text-lg font-semibold">
            My current skills
          </h2>
          <span className="text-sm text-muted">
            {shown.length} {shown.length === 1 ? "skill" : "skills"}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] border-collapse">
            <thead>
              <tr className="border-y border-line bg-surface">
                {["Skill", "Level", "Actions"].map((h) => (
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
              {shown.map((s) => (
                <tr
                  key={s.id}
                  className={`border-b border-line transition-colors last:border-0 ${editing?.id === s.id ? "bg-indigo-50" : "hover:bg-[#f8faff]"}`}
                >
                  <td className="px-6 py-3.5 font-semibold">
                    {s.name}
                    <span className="block text-sm font-normal text-muted">
                      {s.category}
                      {s.experience && ` · ${s.experience}`}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${levelStyles[s.level]}`}
                    >
                      {s.level}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${s.name}`}
                        onClick={() => {
                          setConfirmId(null);
                          reset(s);
                          goToForm();
                        }}
                        className={`${mini} border-line bg-white hover:border-brand hover:text-brand`}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        aria-label={
                          confirmId === s.id
                            ? `Confirm delete ${s.name}`
                            : `Delete ${s.name}`
                        }
                        onClick={() => onDelete(s)}
                        className={`${mini} ${confirmId === s.id ? "border-error bg-error text-white" : "border-line bg-white hover:border-error hover:text-error"}`}
                      >
                        {confirmId === s.id ? "Sure?" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {shown.length === 0 && (
          <p className="px-6 py-9 text-center text-muted">
            No skills found. Add your first skill below.
          </p>
        )}
      </section>

      <section
        ref={formCard}
        aria-labelledby="form-title"
        className="rounded-2xl border border-line bg-white px-5 py-6 min-[761px]:px-8 min-[761px]:py-7"
      >
        <h2 id="form-title" className="mb-1 text-lg font-semibold">
          {editing ? "Edit skill" : "Add new skill"}
        </h2>
        <p className="mb-6 text-sm text-muted">
          Tell us what you know so we can find your gaps.
        </p>
        <form
          key={formKey}
          onSubmit={onSubmit}
          noValidate
          className="space-y-[18px]"
        >
          <Field
            label="Skill name"
            name="skillName"
            placeholder="e.g. Spring Boot"
            autoComplete="off"
            defaultValue={editing?.name}
            error={errors.skillName}
          />
          <div className="grid gap-[18px] min-[761px]:grid-cols-2 min-[761px]:gap-4">
            <SelectField
              label="Category"
              name="category"
              placeholder="Select category"
              options={categories}
              defaultValue={editing?.category ?? ""}
              error={errors.category}
            />
            <SelectField
              label="Proficiency level"
              name="level"
              placeholder="Select level"
              options={Object.keys(levelStyles)}
              defaultValue={editing?.level ?? ""}
              error={errors.level}
            />
          </div>
          <Field
            label="Experience"
            name="experience"
            placeholder="e.g. 1 year, two university projects"
            autoComplete="off"
            defaultValue={editing?.experience}
          />
          <div className="flex justify-end gap-3 pt-2">
            {editing && (
              <button
                type="button"
                onClick={() => reset()}
                className="h-[46px] cursor-pointer rounded-[10px] border border-line bg-white px-5 text-[15px] font-semibold hover:bg-surface"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="h-[46px] cursor-pointer rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca]"
            >
              {editing ? "Update skill" : "Save skill"}
            </button>
          </div>
        </form>
      </section>
      <Toast message={message} />
    </Page>
  );
}
