import { Link } from "react-router-dom";
import { COLLEGE } from "../../lib/constants";

export function LogoMark({ className = "h-8 w-8" }) {
  return (
    <img src="/logo.png" alt="" aria-hidden="true" draggable="false"
      className={`${className} shrink-0 rounded-full bg-white object-contain`} />
  );
}

export default function Logo({ to = "/", light = false }) {
  return (
    <Link to={to} className="group inline-flex items-center gap-2.5" aria-label={`${COLLEGE.name} – ${COLLEGE.portalName} home`}>
      <LogoMark className="h-10 w-10 transition-transform group-hover:-rotate-6" />
      <span className="flex min-w-0 flex-col leading-none">
        <span className={`font-display text-[14px] font-bold tracking-tight sm:text-[15.5px] ${light ? "text-white" : "text-ink-900"}`}>
          <span className="sm:hidden">Prashanti ({COLLEGE.shortName})</span>
          <span className="hidden sm:inline">{COLLEGE.name}</span>
        </span>
        <span className={`mt-1 text-[11px] font-semibold uppercase tracking-wider ${light ? "text-white/85" : "text-brand-600"}`}>
          {COLLEGE.portalName}
        </span>
      </span>
    </Link>
  );
}
