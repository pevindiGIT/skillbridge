import { useOutletContext } from "react-router";

export type Profile = {
  name: string;
  email: string;
  uni: string;
  deg: string;
  year: string;
  about: string;
  photo: string;
};

export type ProfileContext = {
  profile: Profile;
  setProfile: (profile: Profile) => void;
  /** False while the signed-in user’s profile is loading from the API. */
  loaded: boolean;
};

/** Profile held by AppLayout, shared by the sidebar, Profile and Settings. */
export const useProfile = () => useOutletContext<ProfileContext>();
