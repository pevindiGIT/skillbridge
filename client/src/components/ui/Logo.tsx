import { Link } from "react-router";
import { LogoMark } from "./icons";

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <LogoMark className="size-[30px]" />
      <span className="text-xl font-bold text-white">SkillBridge</span>
    </Link>
  );
}