export const isEmail = (value: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

/** Keeps only the failed rules and focuses the first invalid control. */
export function collectErrors(
  form: HTMLFormElement,
  rules: Record<string, string | false>,
) {
  const errors: Record<string, string> = {};
  for (const [name, message] of Object.entries(rules)) {
    if (message) errors[name] = message;
  }
  const first = Object.keys(errors)[0];
  if (first) (form.elements.namedItem(first) as HTMLElement).focus();
  return errors;
}
