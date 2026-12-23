import { Search } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { SelectField } from "../components/ui/form";
import { inputClass } from "../components/ui/formStyles";
import { LoadError, Loading } from "../components/ui/state";
import { useToast } from "../components/ui/useToast";
import { collectErrors } from "../components/ui/validate";
import { api, ApiError } from "../lib/api";
import { levelNames } from "../lib/levels";
import { useApi } from "../lib/useApi";

const levelStyles: Record<string, string> = {
  "Not learned": "bg-slate-100 text-muted",
  Beginner: "bg-slate-100 text-muted",
  Basic: "bg-blue-100 text-brand-blue",
  Intermediate: "bg-indigo-50 text-brand",
  Advanced: "bg-green-100 text-success",
};
// Levels 1 to 4 can be picked; 0 (not learned) only shows if a skill sits at it.
const pickable = levelNames.slice(1);

type CatalogSkill = { id: number; name: string; category: string | null };
type UserSkill = { level: number; skill: CatalogSkill };

const mini =
  "h-[34px] cursor-pointer rounded-lg border px-3.5 text-sm font-medium transition-colors";

export default function SkillsPage() {
  const catalog = useApi<{ skills: CatalogSkill[] }>("/api/skills");
  const mine = useApi<{ skills: UserSkill[] }>("/api/me/skills");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<UserSkill | null>(null);
  const [category, setCategory] = useState("");
  const [skillName, setSkillName] = useState("");
  const [level, setLevel] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, notify] = useToast();
  const formCard = useRef<HTMLElement>(null);

  const all = catalog.data?.skills ?? [];
  const owned = mine.data?.skills ?? [];
  const ownedIds = new Set(owned.map((o) => o.skill.id));
  const categories = [...new Set(all.map((s) => s.category).filter((c): c is string => !!c))].sort();
  // A skill can be added once, so owned ones leave the list unless it is being edited.
  const choices = all.filter((s) => (!category || s.category === category) && !ownedIds.has(s.id));
  const loading = catalog.loading || mine.loading;
  const error = catalog.error ?? mine.error;

  // "Sure?" reverts to "Delete" after 3 seconds.
  useEffect(() => {
    if (confirmId === null) return;
    const timer = setTimeout(() => setConfirmId(null), 3000);
    return () => clearTimeout(timer);
  }, [confirmId]);

  const term = query.trim().toLowerCase();
  const shown = owned.filter((s) =>
    `${s.skill.name} ${s.skill.category ?? ""}`.toLowerCase().includes(term),
  );

  function goToForm() {
    formCard.current?.scrollIntoView({ behavior: "smooth" });
    requestAnimationFrame(() =>
      formCard.current?.querySelector("select")?.focus({ preventScroll: true }),
    );
  }

  function reset(skill: UserSkill | null = null) {
    setEditing(skill);
    setErrors({});
    setCategory(skill?.skill.category ?? "");
    setSkillName(skill?.skill.name ?? "");
    setLevel(skill ? levelNames[skill.level] : "");
  }

  async function onDelete(s: UserSkill) {
    if (confirmId !== s.skill.id) return setConfirmId(s.skill.id);
    setConfirmId(null);
    try {
      await api(`/api/me/skills/${s.skill.id}`, "DELETE");
      if (editing?.skill.id === s.skill.id) reset();
      notify(`${s.skill.name} deleted`);
      mine.reload();
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not delete the skill.");
    }
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const target = editing?.skill ?? all.find((s) => s.name === skillName);
    const found = collectErrors(e.currentTarget, {
      skill: !target && "Select a skill.",
      level: !level && "Select a level.",
    });
    setErrors(found);
    if (!target || Object.keys(found).length) return;

    setBusy(true);
    const value = levelNames.indexOf(level);
    try {
      if (editing) await api(`/api/me/skills/${target.id}`, "PATCH", { level: value });
      else await api("/api/me/skills", "POST", { skillId: target.id, level: value });
      notify(`${target.name} ${editing ? "updated" : "added"}`);
      setQuery("");
      reset();
      mine.reload();
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) setErrors({ skill: "You already added this skill." });
      else notify(err instanceof Error ? err.message : "Could not save the skill.");
    } finally {
      setBusy(false);
    }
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
                  key={s.skill.id}
                  className={`border-b border-line transition-colors last:border-0 ${editing?.skill.id === s.skill.id ? "bg-indigo-50" : "hover:bg-[#f8faff]"}`}
                >
                  <td className="px-6 py-3.5 font-semibold">
                    {s.skill.name}
                    <span className="block text-sm font-normal text-muted">
                      {s.skill.category}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <span
                      className={`inline-block rounded-full px-3 py-0.5 text-[13px] font-semibold ${levelStyles[levelNames[s.level]]}`}
                    >
                      {levelNames[s.level]}
                    </span>
                  </td>
                  <td className="px-6 py-3.5">
                    <div className="flex gap-2">
                      <button
                        type="button"
                        aria-label={`Edit ${s.skill.name}`}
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
                          confirmId === s.skill.id
                            ? `Confirm delete ${s.skill.name}`
                            : `Delete ${s.skill.name}`
                        }
                        onClick={() => onDelete(s)}
                        className={`${mini} ${confirmId === s.skill.id ? "border-error bg-error text-white" : "border-line bg-white hover:border-error hover:text-error"}`}
                      >
                        {confirmId === s.skill.id ? "Sure?" : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {loading && <Loading />}
        {error && <LoadError error={error} onRetry={() => (catalog.error ? catalog.reload() : mine.reload())} />}
        {!loading && !error && shown.length === 0 && (
          <p className="px-6 py-9 text-center text-muted">
            {owned.length === 0 ? "You have not added any skills yet. Add your first skill below." : "No skills match your search."}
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
        <form onSubmit={onSubmit} noValidate className="space-y-[18px]">
          <div className="grid gap-[18px] min-[761px]:grid-cols-2 min-[761px]:gap-4">
            <SelectField
              label="Category"
              name="category"
              placeholder="All categories"
              options={categories}
              value={category}
              disabled={!!editing}
              onChange={(e) => {
                setCategory(e.target.value);
                setSkillName("");
              }}
            />
            <SelectField
              label="Skill"
              name="skill"
              placeholder="Select skill"
              options={editing ? [editing.skill.name] : choices.map((c) => c.name)}
              value={skillName}
              disabled={!!editing}
              onChange={(e) => setSkillName(e.target.value)}
              error={errors.skill}
            />
          </div>
          <SelectField
            label="Proficiency level"
            name="level"
            placeholder="Select level"
            options={pickable}
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            error={errors.level}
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
              disabled={busy}
              className="h-[46px] cursor-pointer rounded-[10px] bg-brand px-5 text-[15px] font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Saving…" : editing ? "Update skill" : "Save skill"}
            </button>
          </div>
        </form>
      </section>
      <Toast message={message} />
    </Page>
  );
}
