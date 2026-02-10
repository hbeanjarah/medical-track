import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";

interface Props {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon: Icon, title, description, action }: Props) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 animate-fade-in">
      <div className="relative mb-6">
        <div className="absolute inset-0 w-24 h-24 bg-teal-100 rounded-full scale-150 opacity-30" />
        <div className="relative w-24 h-24 bg-teal-50 rounded-full flex items-center justify-center">
          <Icon className="w-10 h-10 text-teal-400" />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-slate-900 mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-slate-500 text-center max-w-xs mb-6">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
