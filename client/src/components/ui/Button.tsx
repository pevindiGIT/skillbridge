import type { ReactNode } from "react";
import { Link } from "react-router";

type Variant = "primary" | "outline";
type Size = "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "border-transparent bg-brand text-white hover:bg-indigo-500",
  outline: "border-[#475569] text-white hover:bg-white/5",
};

const sizes: Record<Size, string> = {
  sm: "px-[18px] py-[9px] text-[15px]",
  md: "px-[25px] py-[13px] text-base",
};

type Props = {
  to: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
};

export default function Button({
  to,
  variant = "primary",
  size = "md",
  className = "",
  children,
}: Props) {
  return (
    <Link
      to={to}
      className={`inline-flex items-center justify-center rounded-[10px] border font-semibold transition-colors ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </Link>
  );
}