import { ChevronDown } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { FieldError } from "../components/ui/form";
import { control, inputClass } from "../components/ui/formStyles";
import { useProfile, type Profile } from "../components/ui/useProfile";
import { useToast } from "../components/ui/useToast";
import { collectErrors, isEmail } from "../components/ui/validate";
import { api } from "../lib/api";
import { saveExtras } from "../lib/profileExtras";

const years = ["2026", "2027", "2028", "2029", "2030", "2031", "Other"];

const textFields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "uni", label: "University", type: "text" },
  { name: "deg", label: "Degree / programme", type: "text" },
] as const;

const fieldClass = `${inputClass} read-only:bg-surface read-only:text-slate-700 disabled:text-slate-700`;
const labelClass = "mb-1.5 block text-sm font-semibold";
const button =
  "h-11 cursor-pointer whitespace-nowrap rounded-[10px] px-5 text-[15px] font-semibold transition-colors";

export default function ProfilePage() {
  const { profile, setProfile, loaded } = useProfile();
  const [busy, setBusy] = useState(false);
  // null while the form is locked; a working copy while editing.
  const [draft, setDraft] = useState<Profile | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, notify] = useToast();

  const editing = draft !== null;
  const values = draft ?? profile;
  const initial = (profile.name.charAt(0) || "S").toUpperCase();

  function change(
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) {
    if (draft) setDraft({ ...draft, [e.target.name]: e.target.value });
  }

  function stopEditing() {
    setDraft(null);
    setErrors({});
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!draft) return;
    const found = collectErrors(e.currentTarget, {
      name: !draft.name.trim() && "Enter your full name.",
      email: !isEmail(draft.email) && "Enter a valid email address.",
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    try {
      // The API stores only the name; the other fields are kept in this browser (see profileExtras).
      const { profile: saved } = await api<{ profile: { name: string | null } }>(
        "/api/me/profile",
        "PATCH",
        { name: draft.name.trim() },
      );
      // The photo saves on its own, and the email is changed in Settings.
      const saved2 = { ...draft, name: saved.name ?? "", email: profile.email, photo: profile.photo };
      saveExtras(profile.email, { uni: saved2.uni, deg: saved2.deg, year: saved2.year, about: saved2.about });
      setProfile(saved2);
      stopEditing();
      notify("Profile saved");
    } catch (err) {
      notify(err instanceof Error ? err.message : "Could not save your profile.");
    } finally {
      setBusy(false);
    }
  }

  function onPhoto(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // lets the same file be picked again
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Choose an image file");
    if (file.size > 3 * 1024 * 1024)
      return notify("Choose an image under 3 MB");
    const reader = new FileReader();
    reader.onload = () => {
      setProfile({ ...profile, photo: String(reader.result) });
      notify("Photo updated");
    };
    reader.readAsDataURL(file);
  }

  return (
    <Page width="max-w-[820px]">
      <PageHeader title="My profile" lead="Manage your personal information.">
        <Bell />
      </PageHeader>

      <section
        aria-label="Profile summary"
        className="mb-5 flex flex-col items-center gap-6 overflow-hidden rounded-2xl bg-linear-135 from-navy to-[#1e1b4b] px-5 py-6 text-center text-white min-[761px]:flex-row min-[761px]:p-7 min-[761px]:text-left"
      >
        <div className="relative size-24 shrink-0">
          <div className="grid size-24 place-items-center overflow-hidden rounded-full border-[3px] border-white/20 bg-linear-135 from-brand to-brand-blue text-[34px] font-bold">
            {profile.photo ? (
              <img src={profile.photo} alt="" className="size-full object-cover" />
            ) : (
              initial
            )}
          </div>
          <input
            id="photo"
            type="file"
            accept="image/*"
            aria-label="Change profile picture"
            onChange={onPhoto}
            className="peer sr-only"
          />
          <label
            htmlFor="photo"
            title="Change photo"
            className="absolute -bottom-0.5 -right-0.5 grid size-[34px] cursor-pointer place-items-center rounded-full bg-white text-[15px] shadow-md transition-transform hover:scale-110 peer-focus-visible:outline-3 peer-focus-visible:outline-brand-blue"
          >
            <span aria-hidden="true">📷</span>
          </label>
        </div>
        <div className="min-w-0 flex-1 wrap-anywhere">
          <h2 className="text-2xl font-semibold">
            {loaded ? profile.name : "Loading…"}
          </h2>
          <p className="text-sm text-slate-300">{profile.email}</p>
        </div>
        {!editing && (
          <button
            type="button"
            disabled={!loaded}
            onClick={() => {
              setDraft(profile);
              document.getElementById("name")?.focus();
            }}
            className={`${button} bg-white text-ink hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60`}
          >
            Edit profile
          </button>
        )}
      </section>

      <section
        aria-labelledby="personal"
        className="rounded-2xl border border-line bg-white px-5 py-6 min-[761px]:p-7"
      >
        <h2 id="personal" className="mb-1 text-lg font-semibold">
          Personal information
        </h2>
        <p className="mb-6 text-sm text-muted">
          {editing
            ? "You are editing your profile."
            : "Select Edit profile to change your details."}
        </p>
        <form onSubmit={onSubmit} noValidate className="space-y-5">
          {textFields.map(({ label, name, ...input }) => (
            <div key={name}>
              <label htmlFor={name} className={labelClass}>
                {label}
              </label>
              <input
                {...input}
                {...control(name, errors[name])}
                value={values[name]}
                onChange={change}
                readOnly={!editing || name === "email"}
                className={fieldClass}
              />
              {name === "email" && editing && (
                <p className="mt-1.5 text-sm text-muted">
                  Change your email address in Settings.
                </p>
              )}
              <FieldError name={name} error={errors[name]} />
            </div>
          ))}
          <div>
            <label htmlFor="year" className={labelClass}>
              Graduation year
            </label>
            <div className="relative">
              <select
                {...control("year", errors.year)}
                value={values.year}
                onChange={change}
                disabled={!editing}
                className={`${fieldClass} cursor-pointer appearance-none pr-10 disabled:cursor-default`}
              >
                <option value="">Select year</option>
                {years.map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
              {editing && (
                <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
              )}
            </div>
            <FieldError name="year" error={errors.year} />
          </div>
          <div>
            <label htmlFor="about" className={labelClass}>
              About me
            </label>
            <textarea
              {...control("about")}
              value={values.about}
              onChange={change}
              readOnly={!editing}
              maxLength={300}
              className={`${fieldClass} h-auto min-h-[110px] resize-y py-3`}
            />
            <p className="mt-1.5 text-right text-[13px] text-muted">
              {values.about.length} / 300
            </p>
          </div>
          <div className="flex justify-end gap-3">
            {editing && (
              <button
                type="button"
                onClick={stopEditing}
                disabled={busy}
                className={`${button} border border-line bg-white hover:bg-surface`}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!editing || busy}
              className={`${button} bg-brand text-white hover:bg-[#4338ca] disabled:cursor-not-allowed disabled:bg-slate-300`}
            >
              {busy ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <Toast message={toast} />
    </Page>
  );
}
