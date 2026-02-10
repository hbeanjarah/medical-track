import { ReactNode } from "react";

type Variant = "success" | "warning" | "danger" | "info" | "neutral";

interface Props {
  children: ReactNode;
  variant?: Variant;
  className?: string;
}

const variants: Record<Variant, string> = {
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-rose-50 text-rose-700 border-rose-200",
  info: "bg-teal-50 text-teal-700 border-teal-200",
  neutral: "bg-slate-50 text-slate-600 border-slate-200",
};

export function Badge({
  children,
  variant = "neutral",
  className = "",
}: Props) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
