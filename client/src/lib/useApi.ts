import { useEffect, useState } from "react";
import { api, ApiError } from "./api";

type State<T> = { data?: T; error?: ApiError; loading: boolean };

/** GETs `path` on mount and whenever it changes. A null path fetches nothing. */
export function useApi<T>(path: string | null) {
  const [state, setState] = useState<State<T>>({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;
    api<T>(path)
      .then((data) => !cancelled && setState({ data, loading: false }))
      .catch((e: unknown) => {
        if (cancelled) return;
        setState({ loading: false, error: e instanceof ApiError ? e : new ApiError(0, "Something went wrong.") });
      });
    return () => {
      cancelled = true;
    };
  }, [path, attempt]);

  return {
    ...state,
    // Only the first load counts: a reload keeps showing the current data.
    loading: path !== null && state.loading && state.data === undefined,
    reload: () => {
      setState((s) => ({ ...s, error: undefined, loading: true }));
      setAttempt((n) => n + 1);
    },
  };
}

/** The API answers 400 "No target career set" for pages that need one. */
export const isNoCareer = (e?: ApiError) => e?.status === 400 && /target career/i.test(e.message);
