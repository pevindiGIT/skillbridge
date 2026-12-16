import type { ReactNode } from "react";

export function Page({
  width,
  children,
}: {
  width: string;
  children: ReactNode;
}) {
  return (
    <main
      className={`w-full min-w-0 px-4 pb-12 pt-6 min-[761px]:px-10 min-[761px]:pb-14 min-[761px]:pt-8 ${width}`}
    >
      {children}
    </main>
  );
}

export function PageHeader({
  title,
  lead,
  children,
}: {
  title: string;
  lead: string;
  children?: ReactNode;
}) {
  return (
    <header className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="mb-1 text-[30px] font-bold leading-[1.2] tracking-[-0.01em]">
          {title}
        </h1>
        <p className="text-sm text-muted">{lead}</p>
      </div>
      {children}
    </header>
  );
}

export function Bell() {
  return (
    <button
      type="button"
      aria-label="Notifications"
      className="relative size-[42px] shrink-0 cursor-pointer rounded-[10px] border border-line bg-white text-lg transition-colors hover:border-brand"
    >
      🔔
      <b className="absolute right-2.5 top-[9px] size-2 rounded-full bg-brand ring-2 ring-white" />
    </button>
  );
}

/** Stays mounted so screen readers announce new messages. */
export function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      className={`pointer-events-none fixed bottom-6 left-1/2 z-50 w-max max-w-[90vw] -translate-x-1/2 rounded-xl bg-navy px-5 py-3 text-sm text-white transition-all duration-250 ${message ? "opacity-100" : "translate-y-5 opacity-0"}`}
    >
      {message}
    </div>
  );
}
