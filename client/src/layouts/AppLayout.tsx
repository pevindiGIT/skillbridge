import { useEffect, useState } from "react";
import { Navigate, NavLink, Outlet, ScrollRestoration } from "react-router";
import { LogoMark } from "../components/ui/icons";
import { api, ApiError, getToken } from "../lib/api";
import { loadExtras } from "../lib/profileExtras";
import type { Profile, ProfileContext } from "../components/ui/useProfile";

/** Items without `to` have no page yet. A null entry draws a separator. */
const nav: ({ icon: string; label: string; to?: string } | null)[] = [
  { icon: "▦", label: "Dashboard", to: "/dashboard" },
  { icon: "⚑", label: "Careers", to: "/careers" },
  { icon: "✦", label: "My Skills", to: "/skills" },
  { icon: "◎", label: "Analysis", to: "/analysis" },
  null,
  { icon: "➜", label: "Roadmap", to: "/roadmap" },
  { icon: "❐", label: "Projects", to: "/projects" },
  { icon: "↗", label: "Progress", to: "/progress" },
  null,
  { icon: "☺", label: "Profile", to: "/profile" },
  { icon: "⚙", label: "Settings", to: "/settings" },
];

const item =
  "flex items-center gap-3 whitespace-nowrap rounded-[10px] px-3 py-2.5 text-[15px] font-medium transition-colors";

const initialProfile: Profile = { name: "", email: "", uni: "", deg: "", year: "", about: "", photo: "" };

export default function AppLayout() {
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [loaded, setLoaded] = useState(!getToken());
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const firstName = profile.name.split(" ")[0];

  useEffect(() => {
    if (!getToken()) return;
    let cancelled = false;
    api<{ profile: { name: string | null; email: string } }>("/api/me/profile")
      .then(({ profile: p }) => {
        if (cancelled) return;
        setProfile((cur) => ({ ...cur, ...loadExtras(p.email), name: p.name ?? "", email: p.email }));
        setLoadError("");
        setLoaded(true);
      })
      .catch((e: unknown) => {
        // api() already redirects to /login on 401, so skip the error screen.
        if (cancelled || (e instanceof ApiError && e.status === 401)) return;
        setLoadError(e instanceof ApiError ? e.message : "Could not load your profile.");
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (!getToken()) return <Navigate to="/login" replace />;

  const retry = () => {
    setLoadError("");
    setAttempt((n) => n + 1);
  };

  return (
    <div className="grid min-h-screen grid-cols-1 content-start min-[761px]:grid-cols-[248px_1fr] min-[761px]:content-stretch">
      <aside className="flex min-w-0 flex-col bg-navy p-4 text-slate-300 min-[761px]:sticky min-[761px]:top-0 min-[761px]:h-screen min-[761px]:overflow-y-auto min-[761px]:py-6">
        <NavLink
          to="/"
          className="flex items-center gap-2.5 px-2.5 pb-3 text-xl font-bold text-white min-[761px]:pb-7"
        >
          <LogoMark className="size-[30px]" />
          SkillBridge
        </NavLink>
        <nav
          aria-label="Sidebar"
          className="flex gap-1 overflow-x-auto min-[761px]:flex-col min-[761px]:overflow-visible"
        >
          {nav.map((n, i) => {
            if (!n)
              return (
                <div
                  key={i}
                  className="mx-1 my-2 hidden h-px shrink-0 bg-navy-border min-[761px]:block"
                />
              );
            const content = (
              <>
                <span aria-hidden="true" className="w-5 text-center opacity-80">
                  {n.icon}
                </span>
                {n.label}
              </>
            );
            return n.to ? (
              <NavLink
                key={n.label}
                to={n.to}
                className={({ isActive }) =>
                  `${item} ${isActive ? "bg-brand text-white" : "hover:bg-white/[0.07] hover:text-white"}`
                }
              >
                {content}
              </NavLink>
            ) : (
              <span
                key={n.label}
                aria-disabled="true"
                title="Coming soon"
                className={`${item} cursor-default`}
              >
                {content}
              </span>
            );
          })}
        </nav>
        <div className="mt-auto hidden items-center gap-2.5 border-t border-navy-border p-3 text-sm min-[761px]:flex">
          <div className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-blue font-semibold text-white">
            {firstName.charAt(0).toUpperCase()}
          </div>
          <div>
            {firstName}
            <small className="block text-slate-400">Free plan</small>
          </div>
        </div>
      </aside>

      {loadError ? (
        <main className="grid place-content-center gap-4 p-8 text-center">
          <p role="alert" className="text-slate-700">
            {loadError}
          </p>
          <button
            type="button"
            onClick={retry}
            className="mx-auto rounded-[10px] bg-brand px-5 py-2.5 font-semibold text-white"
          >
            Try again
          </button>
        </main>
      ) : (
        <Outlet context={{ profile, setProfile, loaded } satisfies ProfileContext} />
      )}
      <ScrollRestoration />
    </div>
  );
}
