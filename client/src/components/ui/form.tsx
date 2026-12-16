import { ChevronDown } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { control, inputClass } from "./formStyles";

export function AuthCard({
  title,
  lead,
  className,
  children,
}: {
  title: string;
  lead: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <main
      className={`w-full rounded-[20px] bg-white px-6 py-8 shadow-[0_30px_80px_rgba(79,70,229,0.35)] sm:px-9 sm:py-10 ${className}`}
    >
      <h1 className="text-center text-[26px] font-bold leading-[1.2] tracking-[-0.01em] sm:text-[30px]">
        {title}
      </h1>
      <p className="mb-7 mt-2 text-center text-sm text-muted">{lead}</p>
      {children}
    </main>
  );
}

export function FieldError({ name, error }: { name: string; error?: string }) {
  if (!error) return null;
  return (
    <p id={`${name}-error`} className="mt-1.5 text-[13px] text-error">
      {error}
    </p>
  );
}

export function Field({
  label,
  name,
  error,
  children,
  ...input
}: ComponentProps<"input"> & { label: string; name: string; error?: string }) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <input {...input} {...control(name, error)} className={inputClass} />
      {children}
      <FieldError name={name} error={error} />
    </div>
  );
}

export function SelectField({
  label,
  name,
  error,
  placeholder,
  options,
  ...select
}: ComponentProps<"select"> & {
  label: string;
  name: string;
  error?: string;
  placeholder: string;
  options: string[];
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <select
          // Uncontrolled unless a value is passed.
          defaultValue={select.value === undefined ? "" : undefined}
          {...select}
          {...control(name, error)}
          className={`${inputClass} cursor-pointer appearance-none pr-10`}
        >
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
      </div>
      <FieldError name={name} error={error} />
    </div>
  );
}
