import { ReactNode } from "react";

interface TimelineItem {
  id: string;
  time: string;
  content: ReactNode;
  status?: "success" | "warning" | "danger" | "neutral";
}

interface Props {
  items: TimelineItem[];
  className?: string;
}

const dotColors = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  neutral: "bg-slate-300",
};

export function Timeline({ items, className = "" }: Props) {
  if (items.length === 0) return null;

  return (
    <div className={`space-y-0 ${className}`}>
      {items.map((item, index) => (
        <div key={item.id} className="flex gap-4">
          {/* Time + dot column */}
          <div className="flex flex-col items-center w-14 shrink-0">
            <span className="text-xs font-medium text-slate-500 mb-2">
              {item.time}
            </span>
            <div
              className={`w-3 h-3 rounded-full ${dotColors[item.status || "neutral"]} shrink-0 ring-4 ring-white`}
            />
            {index < items.length - 1 && (
              <div className="w-px flex-1 bg-slate-200 my-1" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 pb-6">{item.content}</div>
        </div>
      ))}
    </div>
  );
}
