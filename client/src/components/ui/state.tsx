import { Link } from "react-router";
import type { ApiError } from "../../lib/api";

export function Loading() {
  return (
    <p role="status" className="py-12 text-center text-muted">
      Loading…
    </p>
  );
}

export function LoadError({ error, onRetry }: { error: ApiError; onRetry: () => void }) {
  return (
    <div className="py-12 text-center">
      <p role="alert" className="mb-4 text-muted">
        {error.message}
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="cursor-pointer rounded-[10px] bg-brand px-5 py-2.5 font-semibold text-white hover:bg-[#4338ca]"
      >
        Try again
      </button>
    </div>
  );
}

export function NoCareer() {
  return (
    <div className="rounded-2xl border border-line bg-white px-6 py-12 text-center">
      <h2 className="mb-1 text-lg font-semibold">Choose a target career first</h2>
      <p className="mb-5 text-sm text-muted">This page is built around the career you are aiming for.</p>
      <Link
        to="/careers"
        className="inline-flex h-11 items-center rounded-[10px] bg-brand px-5 font-semibold text-white hover:bg-[#4338ca]"
      >
        Explore careers
      </Link>
    </div>
  );
}
