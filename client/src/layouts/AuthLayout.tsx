import { Link, Outlet } from "react-router";
import { LogoMark } from "../components/ui/icons";

export default function AuthLayout() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-navy px-6 py-10">
      <div className="pointer-events-none fixed left-1/2 top-[-18%] h-[520px] w-[820px] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(79,70,229,0.55),transparent_70%)] blur-[30px]" />
      <div className="pointer-events-none fixed bottom-[-25%] right-[-10%] h-[420px] w-[600px] bg-[radial-gradient(closest-side,rgba(37,99,235,0.3),transparent_70%)]" />

      <div className="relative flex w-full flex-col items-center">
        <Link to="/" className="mb-7 flex items-center gap-2.5">
          <LogoMark className="size-9" />
          <span className="text-2xl font-bold text-white">SkillBridge</span>
        </Link>
        <Outlet />
      </div>
    </div>
  );
}
