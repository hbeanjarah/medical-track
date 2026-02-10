import { ReactNode } from "react";

interface Props {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: Props) {
  return (
    <div
      className={`bg-white rounded-xl shadow-sm border border-slate-200/60 hover:shadow-md transition-shadow duration-200 ${className}`}
    >
      {children}
    </div>
  );
}

export function CardHeader({ children, className = "" }: Props) {
  return (
    <div className={`p-6 border-b border-slate-200/60 ${className}`}>
      {children}
    </div>
  );
}

export function CardBody({ children, className = "" }: Props) {
  return <div className={`p-6 ${className}`}>{children}</div>;
}
