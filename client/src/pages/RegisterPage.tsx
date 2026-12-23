import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import { AuthCard, Field, FieldError, SelectField } from "../components/ui/form";
import {
  control,
  linkClass,
  submitClass,
} from "../components/ui/formStyles";
import { collectErrors, isEmail } from "../components/ui/validate";
import { api, ApiError, setToken } from "../lib/api";
import { saveExtras } from "../lib/profileExtras";

const years = ["2026", "2027", "2028", "2029", "2030", "2031", "Other"];
const meterColors = ["bg-error", "bg-amber-500", "bg-brand-blue", "bg-success"];

/** 0 for empty, otherwise 1 (weak) to 4 (strong). */
function strength(v: string) {
  if (!v) return 0;
  const score = [
    v.length >= 8,
    /[A-Z]/.test(v) && /[a-z]/.test(v),
    /\d/.test(v),
    /[^A-Za-z0-9]/.test(v),
  ].filter(Boolean).length;
  return Math.max(score, 1);
}

export default function RegisterPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");
  const score = strength(password);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const data = new FormData(e.currentTarget);
    const value = (name: string) => String(data.get(name) ?? "");
    const confirm = value("confirm");
    const found = collectErrors(e.currentTarget, {
      fullName: !value("fullName").trim() && "Enter your full name.",
      email: !isEmail(value("email")) && "Enter a valid email address.",
      password: password.length < 8 && "Use at least 8 characters.",
      confirm: (!confirm || confirm !== password) && "Passwords do not match.",
      university: !value("university").trim() && "Enter your university.",
      degree: !value("degree").trim() && "Enter your degree or programme.",
      year: !value("year") && "Select your graduation year.",
      terms: !data.has("terms") && "You need to accept the terms to continue.",
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    // university, degree and year are not sent: the backend has no fields for them. They are kept in this browser for the Profile page.
    const email = value("email").trim();
    setBusy(true);
    setServerError("");
    try {
      await api("/api/auth/register", "POST", { name: value("fullName").trim(), email, password });
    } catch (err) {
      setBusy(false);
      if (err instanceof ApiError && err.status === 409) setErrors({ email: "This email is already registered." });
      else if (err instanceof ApiError && err.status === 400 && /email/i.test(err.message))
        setErrors({ email: err.message });
      else if (err instanceof ApiError && err.status === 400 && /password/i.test(err.message))
        setErrors({ password: err.message });
      else setServerError(err instanceof Error ? err.message : "Registration failed.");
      return;
    }
    try {
      const { token } = await api<{ token: string }>("/api/auth/login", "POST", { email, password });
      setToken(token);
      saveExtras(email, { uni: value("university").trim(), deg: value("degree").trim(), year: value("year"), about: "" });
      navigate("/dashboard");
    } catch {
      // Account exists but auto-login failed: let the user log in by hand.
      navigate("/login");
    }
  }

  return (
    <AuthCard
      title="Create account"
      lead="Start your career journey today."
      className="max-w-[480px]"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="space-y-[18px]">
          <Field
            label="Full name"
            name="fullName"
            placeholder="Your full name"
            autoComplete="name"
            error={errors.fullName}
          />
          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
          />

          <div className="grid gap-[18px] sm:grid-cols-2 sm:gap-4">
            <Field
              label="Password"
              name="password"
              type="password"
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
            >
              <div className="mt-2 flex gap-1" aria-hidden="true">
                {meterColors.map((c, i) => (
                  <i
                    key={c}
                    className={`h-1 flex-1 rounded-full transition-colors ${i < score ? meterColors[score - 1] : "bg-line"}`}
                  />
                ))}
              </div>
            </Field>
            <Field
              label="Confirm password"
              name="confirm"
              type="password"
              placeholder="Repeat password"
              autoComplete="new-password"
              error={errors.confirm}
            />
          </div>

          <Field
            label="University"
            name="university"
            placeholder="e.g. University of Colombo"
            autoComplete="organization"
            error={errors.university}
          />
          <Field
            label="Degree / programme"
            name="degree"
            placeholder="e.g. BSc in Information Systems"
            error={errors.degree}
          />

          <SelectField
            label="Graduation year"
            name="year"
            placeholder="Select year"
            options={years}
            error={errors.year}
          />

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-sm font-medium">
              <input
                {...control("terms", errors.terms)}
                type="checkbox"
                className="mt-0.5 size-[18px] shrink-0 accent-brand"
              />
              <span>
                I agree to the {/* placeholder until a terms page exists */}
                <a href="#terms" className={linkClass}>
                  Terms and Conditions
                </a>
              </span>
            </label>
            <FieldError name="terms" error={errors.terms} />
          </div>
        </div>

        {serverError && (
          <p role="alert" className="mt-4 text-sm font-medium text-error">
            {serverError}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className={`${submitClass} mt-6 disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {busy ? "Creating account…" : "Create account"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link to="/login" className={linkClass}>
          Login
        </Link>
      </p>
    </AuthCard>
  );
}
