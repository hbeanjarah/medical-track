import { LucideIcon } from "lucide-react";

type ColorVariant = "teal" | "emerald" | "amber" | "rose";

interface Props {
  icon: LucideIcon;
  label: string;
  value: string | number;
  color?: ColorVariant;
}

const colors: Record<ColorVariant, { bg: string; icon: string }> = {
  teal: { bg: "bg-teal-50", icon: "text-teal-600" },
  emerald: { bg: "bg-emerald-50", icon: "text-emerald-600" },
  amber: { bg: "bg-amber-50", icon: "text-amber-600" },
  rose: { bg: "bg-rose-50", icon: "text-rose-600" },
};

export function StatCard({ icon: Icon, label, value, color = "teal" }: Props) {
  const c = colors[color];
  return (
    <div className="bg-white rounded-xl border border-slate-200/60 p-5 hover:shadow-md transition-shadow duration-200">
      <div className="flex items-center gap-3">
        <div
          className={`w-10 h-10 ${c.bg} rounded-lg flex items-center justify-center`}
        >
          <Icon className={`w-5 h-5 ${c.icon}`} />
        </div>
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <p className="text-2xl font-semibold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
