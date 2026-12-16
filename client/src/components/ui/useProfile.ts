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
};

/** Profile held by AppLayout, shared by the sidebar, Profile and Settings. */
export const useProfile = () => useOutletContext<ProfileContext>();
