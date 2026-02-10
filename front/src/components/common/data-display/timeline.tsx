"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";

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

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.07 },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: "easeOut" } },
};

export function Timeline({ items, className = "" }: Props) {
  if (items.length === 0) return null;

  return (
    <motion.div
      className={`space-y-0 ${className}`}
      variants={container}
      initial="hidden"
      animate="show"
    >
      {items.map((entry, index) => (
        <motion.div key={entry.id} className="flex gap-4" variants={item}>
          {/* Time + dot column */}
          <div className="flex flex-col items-center w-14 shrink-0">
            <span className="text-xs font-medium text-slate-500 mb-2">
              {entry.time}
            </span>
            <div
              className={`w-3 h-3 rounded-full ${dotColors[entry.status || "neutral"]} shrink-0 ring-4 ring-white`}
            />
            {index < items.length - 1 && (
              <div className="w-px flex-1 bg-slate-200 my-1" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 pb-6">{entry.content}</div>
        </motion.div>
      ))}
    </motion.div>
  );
}
