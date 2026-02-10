import { ReactNode } from "react";
import { Activity } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex">
      {/* Left panel — branding (desktop only) */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-teal-600 to-teal-800 relative overflow-hidden items-center justify-center">
        {/* Decorative circles */}
        <div className="absolute top-1/4 -left-20 w-72 h-72 bg-teal-500/20 rounded-full animate-pulse-soft" />
        <div
          className="absolute bottom-1/4 -right-16 w-56 h-56 bg-teal-400/15 rounded-full animate-pulse-soft"
          style={{ animationDelay: "1.5s" }}
        />

        <div className="relative z-10 text-center px-12">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-2xl mb-8">
            <Activity className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white mb-3">MedTrack</h1>
          <p className="text-teal-100 text-lg leading-relaxed">
            Votre compagnon de santé au quotidien.
            <br />
            Suivez vos traitements en toute simplicité.
          </p>
        </div>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex flex-col bg-white">
        {/* Mobile header */}
        <div className="lg:hidden flex items-center gap-3 px-6 pt-8 pb-4">
          <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900">MedTrack</h1>
            <p className="text-xs text-slate-500">Suivi de médicaments</p>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
