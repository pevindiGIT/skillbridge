export const inputClass =
  "h-[46px] w-full rounded-[10px] border border-line bg-surface px-3.5 text-base text-ink transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:outline-none focus:ring-3 focus:ring-brand/20 aria-invalid:border-error";

export const submitClass =
  "h-12 w-full cursor-pointer rounded-[10px] bg-brand font-semibold text-white transition hover:-translate-y-px hover:bg-[#4338ca] active:translate-y-0";

export const linkClass = "font-medium text-brand-blue hover:underline";

/** Props that tie a control to its name, label and error message. */
export function control(name: string, error?: string) {
  return {
    id: name,
    name,
    "aria-invalid": !!error,
    "aria-describedby": error ? `${name}-error` : undefined,
  };
}
