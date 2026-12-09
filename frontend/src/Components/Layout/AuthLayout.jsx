import { ListChecks, MousePointerClick, Award } from "lucide-react";
import { LogoMark } from "../ui";
import { COLLEGE } from "../../lib/constants";

const POINTS = [
  [ListChecks, "Track every subject's assignment, lab manual and presentation"],
  [MousePointerClick, "Faculty approve submissions in a single click"],
  [Award, "The HOD issues a numbered digital certificate"],
];

export default function AuthLayout({ title, subtitle, children, wide = false }) {
  return (
    <div className="min-h-screen bg-white pt-16 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
      <aside className="relative hidden overflow-hidden bg-brand-600 lg:block">
        <img src="/campus.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full scale-105 object-cover blur-[3px]" />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-500/90 via-brand-600/85 to-brand-800/90" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_10%,rgba(255,255,255,.22),transparent),radial-gradient(50%_40%_at_90%_90%,rgba(255,255,255,.10),transparent)]" />
        <div className="absolute inset-0 opacity-[.10] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:44px_44px]" />
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="flex items-center gap-4">
            <LogoMark className="h-16 w-16 ring-4 ring-white/40 shadow-lg" />
            <div>
              <p className="font-display text-lg font-semibold leading-tight text-white">{COLLEGE.name}</p>
              <p className="mt-1 text-xs text-white/80">{COLLEGE.affiliation}</p>
            </div>
          </div>
          <div>
            <h2 className="max-w-md font-display text-4xl font-semibold leading-tight tracking-tight text-white">
              Semester-end clearance, without the paper chase.
            </h2>
            <ul className="mt-8 space-y-4">
              {POINTS.map(([Icon, p]) => (
                <li key={p} className="flex items-start gap-3.5 text-[15px] text-white/90">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 shadow-sm"><Icon size={16} /></span>
                  <span className="pt-1">{p}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="text-xs text-white/75">© {new Date().getFullYear()} {COLLEGE.group}, {COLLEGE.city} · {COLLEGE.motto}</p>
        </div>
      </aside>
      <main className="flex items-start justify-center px-5 py-12 sm:px-8 lg:items-center lg:py-16">
        <div className={`w-full ${wide ? "max-w-xl" : "max-w-sm"} animate-fade-in`}>
          <h1 className="text-[26px] font-semibold text-ink-900">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  );
}
