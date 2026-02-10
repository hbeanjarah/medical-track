"use client";

import { InputHTMLAttributes, forwardRef } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
};

export const Input = forwardRef<HTMLInputElement, Props>(
  ({ label, error, id, ...props }, ref) => (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        ref={ref}
        id={id}
        className={`
          w-full px-3 py-2.5 border rounded-lg text-slate-900 bg-white
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
          ${error ? "border-rose-400" : "border-slate-300"}
        `}
        {...props}
      />
      {error && <p className="text-sm text-rose-500">{error}</p>}
    </div>
  ),
);

Input.displayName = "Input";
