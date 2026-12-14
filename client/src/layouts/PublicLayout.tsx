import { useEffect } from "react";
import { Link, Outlet, useLocation } from "react-router";
import Button from "../components/ui/Button";
import Logo from "../components/ui/Logo";

const navLinks = [
  { label: "Home", to: "/" },
  { label: "Features", to: "/#features" },
  { label: "About", to: "/#how-it-works" },
];

export default function PublicLayout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      document
        .getElementById(hash.slice(1))
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [pathname, hash]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 bg-navy/[0.92] px-[60px] backdrop-blur-[10px]">
        <nav className="mx-auto flex h-[68px] max-w-[1160px] items-center justify-between px-6">
          <Logo />
          <ul className="flex gap-8">
            {navLinks.map((l) => (
              <li key={l.label}>
                <Link
                  to={l.to}
                  className="text-[15px] font-medium text-slate-300 hover:text-white"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-3 py-2 text-[15px] font-medium text-white"
            >
              Login
            </Link>
            <Button to="/register" size="sm">
              Sign up
            </Button>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-navy-border bg-navy px-[60px] pb-[33px] pt-[49px]">
        <div className="mx-auto max-w-[1160px] px-6">
          <div className="flex items-start justify-between">
            <div className="space-y-[11px]">
              <Logo />
              <p className="text-sm text-slate-400">
                Bridging the gap between skills and careers.
              </p>
            </div>
            <div className="flex gap-14">
              <FooterColumn
                title="Product"
                items={[
                  { label: "Features", to: "/#features" },
                  { label: "How it works", to: "/#how-it-works" },
                ]}
              />
              <FooterColumn
                title="Account"
                items={[
                  { label: "Login", to: "/login" },
                  { label: "Sign up", to: "/register" },
                ]}
              />
            </div>
          </div>
          <p className="mt-[34px] border-t border-navy-border pt-5 text-sm text-slate-400">
            © 2026 SkillBridge. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FooterColumn({
  title,
  items,
}: {
  title: string;
  items: { label: string; to: string }[];
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-white">{title}</h4>
      <ul className="mt-[11px] space-y-[9px]">
        {items.map((i) => (
          <li key={i.label}>
            <Link to={i.to} className="text-sm text-slate-400 hover:text-white">
              {i.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}