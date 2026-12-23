// shortcut: the API has no fields for university, degree, year or about, so they live in this browser's localStorage, per email. Move them to the database when the schema has columns for them.
export type Extras = { uni: string; deg: string; year: string; about: string };

const key = (email: string) => `skillbridge_profile_extra:${email.trim().toLowerCase()}`;

export function loadExtras(email: string): Extras {
  const empty = { uni: "", deg: "", year: "", about: "" };
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key(email)) ?? "{}") };
  } catch {
    return empty;
  }
}

export const saveExtras = (email: string, extras: Extras) =>
  localStorage.setItem(key(email), JSON.stringify(extras));

export const clearExtras = (email: string) => localStorage.removeItem(key(email));
