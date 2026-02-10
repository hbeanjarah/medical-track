"use client";

import { SelectHTMLAttributes, forwardRef } from "react";

type Props = SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  error?: string;
  options: { value: string; label: string }[];
};

export const Select = forwardRef<HTMLSelectElement, Props>(
  ({ label, error, id, options, ...props }, ref) => (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-slate-700">
        {label}
      </label>
      <select
        ref={ref}
        id={id}
        className={`
          w-full px-3 py-2.5 border rounded-lg text-slate-900 bg-white
          transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent
          ${error ? "border-rose-400" : "border-slate-300"}
        `}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-sm text-rose-500">{error}</p>}
    </div>
  ),
);

Select.displayName = "Select";
