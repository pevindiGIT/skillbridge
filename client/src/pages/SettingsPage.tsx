import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { Bell, Page, PageHeader, Toast } from "../components/ui/app";
import { FieldError } from "../components/ui/form";
import { control, inputClass } from "../components/ui/formStyles";
import { useProfile } from "../components/ui/useProfile";
import { useToast } from "../components/ui/useToast";
import { collectErrors, isEmail } from "../components/ui/validate";

const button =
  "h-11 cursor-pointer rounded-[10px] px-5 font-semibold transition-colors";
const primary = `${button} bg-brand text-white hover:bg-[#4338ca]`;
const ghost = `${button} border border-line hover:border-brand hover:bg-surface`;
const labelClass = "mb-1.5 block text-sm font-semibold";

const notifications = [
  {
    name: "Learning reminders",
    text: "A nudge when you haven’t practised for a few days.",
  },
  {
    name: "Roadmap progress updates",
    text: "A summary when you finish a step on your roadmap.",
  },
];

function Card({
  title,
  lead,
  border = "border-line",
  children,
}: {
  title: string;
  lead: string;
  border?: string;
  children: ReactNode;
}) {
  return (
    <section className={`mb-5 rounded-2xl border bg-white p-6 ${border}`}>
      <h2 className="mb-1 text-lg font-semibold">{title}</h2>
      <p className="mb-4 text-sm text-muted">{lead}</p>
      {children}
    </section>
  );
}

function PasswordField({
  label,
  name,
  error,
  autoComplete,
  hint,
}: {
  label: string;
  name: string;
  error?: string;
  autoComplete: string;
  hint?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>
      <div className="relative">
        <input
          {...control(name, error)}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          className={`${inputClass} pr-[70px]`}
        />
        <button
          type="button"
          onClick={() => setShow(!show)}
          aria-label={`${show ? "Hide" : "Show"} ${label.toLowerCase()}`}
          className="absolute right-1.5 top-1.5 h-[34px] cursor-pointer rounded-lg px-2.5 text-sm font-semibold text-brand hover:bg-brand/10"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {hint && <p className="mt-1.5 text-sm text-muted">{hint}</p>}
      <FieldError name={name} error={error} />
    </div>
  );
}

export default function SettingsPage() {
  const { profile, setProfile } = useProfile();
  const navigate = useNavigate();
  const [emailError, setEmailError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState(false);
  const [toast, notify] = useToast();

  function saveEmail(input: HTMLInputElement) {
    const email = input.value.trim();
    if (!isEmail(email)) return setEmailError("Enter a valid email address.");
    setEmailError("");
    if (email === profile.email) return;
    setProfile({ ...profile, email });
    notify("Email address saved");
  }

  function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const [cur, next, con] = ["current", "next", "confirm"].map((n) =>
      String(data.get(n)),
    );
    const found = collectErrors(form, {
      current: !cur && "Enter your current password.",
      next:
        (next.length < 8 && "Use at least 8 characters.") ||
        (next === cur && "Use a password different from your current one."),
      confirm: (!con || con !== next) && "Passwords don’t match.",
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    // shortcut: nothing is changed, replace with the API call once a backend exists.
    form.reset();
    notify("Password changed");
  }

  return (
    <Page width="max-w-[1000px]">
      <PageHeader title="Settings" lead="Manage your account and preferences.">
        <Bell />
      </PageHeader>

      <Card
        title="Account settings"
        lead="The email you use to sign in and receive updates."
      >
        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            saveEmail(e.currentTarget.elements.namedItem("email") as HTMLInputElement);
          }}
        >
          <label htmlFor="email" className={labelClass}>
            Email address
          </label>
          <input
            {...control("email", emailError)}
            type="email"
            autoComplete="email"
            defaultValue={profile.email}
            onBlur={(e) => saveEmail(e.target)}
            className={inputClass}
          />
          <FieldError name="email" error={emailError} />
        </form>
      </Card>

      <Card
        title="Security"
        lead="Choose a strong password you don’t use anywhere else."
      >
        <form onSubmit={changePassword} noValidate className="space-y-[18px]">
          <PasswordField
            label="Current password"
            name="current"
            autoComplete="current-password"
            error={errors.current}
          />
          <PasswordField
            label="New password"
            name="next"
            autoComplete="new-password"
            hint="At least 8 characters."
            error={errors.next}
          />
          <PasswordField
            label="Confirm new password"
            name="confirm"
            autoComplete="new-password"
            error={errors.confirm}
          />
          <div className="flex justify-end">
            <button type="submit" className={`${primary} w-full min-[761px]:w-auto`}>
              Change password
            </button>
          </div>
        </form>
      </Card>

      <Card
        title="Notification preferences"
        lead="Pick what SkillBridge can email you about."
      >
        <div className="divide-y divide-line">
          {notifications.map((n) => (
            <label
              key={n.name}
              className="flex cursor-pointer items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
            >
              <input
                type="checkbox"
                defaultChecked
                onChange={(e) =>
                  notify(`${n.name} turned ${e.target.checked ? "on" : "off"}`)
                }
                className="mt-0.5 size-[22px] shrink-0 cursor-pointer accent-brand"
              />
              <span>
                <strong className="block font-semibold">{n.name}</strong>
                <small className="block text-sm text-muted">{n.text}</small>
              </span>
            </label>
          ))}
        </div>
      </Card>

      <Card
        title="Account actions"
        lead="Sign out on this device or remove your account for good."
        border="border-red-200"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
          <div>
            <strong className="block font-semibold">Log out</strong>
            <small className="text-sm text-muted">
              You can sign back in any time.
            </small>
          </div>
          <button type="button" onClick={() => navigate("/login")} className={ghost}>
            Log out
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <div>
            <strong className="block font-semibold">Delete account</strong>
            <small className="text-sm text-muted">
              Permanently removes your skills, roadmap and progress.
            </small>
          </div>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className={`${button} border border-error text-error hover:bg-red-50`}
          >
            Delete account
          </button>
        </div>
      </Card>

      {confirming && (
        <DeleteDialog
          onClose={() => setConfirming(false)}
          // shortcut: nothing is deleted, replace with the API call once a backend exists.
          onConfirm={() => navigate("/")}
        />
      )}
      <Toast message={toast} />
    </Page>
  );
}

function DeleteDialog({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState("");
  const confirmed = text.trim() === "DELETE";

  useEffect(() => {
    if (!ref.current?.open) ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="delete-title"
      onClose={onClose}
      // A click on the dialog itself, not its content, is a backdrop click.
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      className="m-auto w-[calc(100%-40px)] max-w-[460px] rounded-[20px] bg-white text-ink backdrop:bg-navy/60"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (confirmed) onConfirm();
        }}
        className="px-5 py-6 min-[761px]:p-8"
      >
        <h3 id="delete-title" className="mb-2 text-2xl font-bold">
          Delete your account?
        </h3>
        <p className="mb-[18px] text-muted">
          This can’t be undone. Type <b>DELETE</b> to confirm.
        </p>
        <label htmlFor="confirmation" className={labelClass}>
          Confirmation
        </label>
        <input
          id="confirmation"
          autoFocus
          autoComplete="off"
          placeholder="DELETE"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className={inputClass}
        />
        <div className="mt-5 flex flex-wrap justify-end gap-3.5">
          <button type="button" onClick={() => ref.current?.close()} className={ghost}>
            Cancel
          </button>
          <button
            type="submit"
            disabled={!confirmed}
            className={`${button} bg-error text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50`}
          >
            Delete account
          </button>
        </div>
      </form>
    </dialog>
  );
}
