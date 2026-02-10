"use client";

import { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
}

const variants = {
  primary: "bg-teal-600 text-white hover:bg-teal-700 disabled:bg-teal-400",
  secondary:
    "bg-slate-100 text-slate-900 hover:bg-slate-200 disabled:bg-slate-50",
  danger: "bg-rose-500 text-white hover:bg-rose-600 disabled:bg-rose-400",
  ghost: "text-slate-600 hover:bg-slate-100 disabled:text-slate-300",
};

const sizes = {
  sm: "py-1.5 px-3 text-sm rounded-lg",
  md: "py-2.5 px-4 rounded-lg",
  lg: "py-3 px-6 text-lg rounded-xl",
};

export function Button({
  children,
  loading,
  variant = "primary",
  size = "md",
  disabled,
  className = "",
  ...props
}: Props) {
  return (
    <button
      className={`inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
          Chargement...
        </>
      ) : (
        children
      )}
    </button>
  );
}
