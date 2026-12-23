import { Eye, EyeOff } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router";
import {
  AuthCard,
  Field,
  FieldError,
} from "../components/ui/form";
import {
  control,
  inputClass,
  linkClass,
  submitClass,
} from "../components/ui/formStyles";
import { collectErrors, isEmail } from "../components/ui/validate";
import { api, setToken } from "../lib/api";

export default function LoginPage() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = collectErrors(e.currentTarget, {
      email:
        !isEmail(String(data.get("email"))) && "Enter a valid email address.",
      password: !data.get("password") && "Enter your password.",
    });
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setBusy(true);
    setServerError("");
    try {
      const { token } = await api<{ token: string }>("/api/auth/login", "POST", {
        email: String(data.get("email")).trim(),
        password: String(data.get("password")),
      });
      setToken(token);
      navigate("/dashboard");
    } catch (err) {
      setServerError(err instanceof Error ? err.message : "Login failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard
      title="Welcome back!"
      lead="Continue your career development journey."
      className="max-w-[420px]"
    >
      <form onSubmit={onSubmit} noValidate>
        <div className="space-y-5">
          <Field
            label="Email address"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            error={errors.email}
          />
          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-sm font-semibold"
            >
              Password
            </label>
            <div className="relative">
              <input
                {...control("password", errors.password)}
                type={show ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                className={`${inputClass} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Hide password" : "Show password"}
                aria-pressed={show}
                className="absolute right-1 top-1 grid size-[38px] cursor-pointer place-items-center rounded-lg text-muted hover:bg-line hover:text-ink"
              >
                {show ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>
            <FieldError name="password" error={errors.password} />
          </div>
        </div>

        <div className="mb-6 mt-6 flex items-center justify-between text-sm">
          <label className="flex cursor-pointer items-center gap-2 font-medium">
            <input
              type="checkbox"
              name="remember"
              className="size-[18px] accent-brand"
            />
            Remember me
          </label>
          {/* placeholder until a password reset page exists */}
          <a href="#forgot" className={linkClass}>
            Forgot password?
          </a>
        </div>

        {serverError && (
          <p role="alert" className="mb-4 text-sm font-medium text-error">
            {serverError}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className={`${submitClass} disabled:cursor-not-allowed disabled:opacity-60`}
        >
          {busy ? "Logging in…" : "Login"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Don't have an account?{" "}
        <Link to="/register" className={linkClass}>
          Sign up
        </Link>
      </p>
    </AuthCard>
  );
}
