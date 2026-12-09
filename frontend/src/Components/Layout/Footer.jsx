import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Globe } from "lucide-react";
import { Logo } from "../ui";
import { COLLEGE } from "../../lib/constants";

const COLS = [
  { title: "Portal", links: [["How it works", "/services"], ["About PITS", "/about"], ["Get started", "/register"]] },
  { title: "Sign in", links: [["Student", "/login?role=student"], ["Faculty", "/login?role=faculty"], ["Head of Department", "/login?role=hod"]] },
];

export default function Footer() {
  return (
    <footer className="no-print border-t-4 border-brand-500 bg-white">
      <div className="container-page grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr_1.5fr]">
        <div className="max-w-xs">
          <Logo />
          <p className="mt-4 text-sm font-medium text-ink-800">{COLLEGE.name}, {COLLEGE.city}</p>
          <p className="mt-1 text-xs text-ink-500">{COLLEGE.affiliation}</p>
          <p className="mt-3 text-sm font-medium text-brand-600">{COLLEGE.motto}</p>
        </div>
        {COLS.map((c) => (
          <div key={c.title}>
            <p className="text-[13px] font-semibold text-ink-900">{c.title}</p>
            <ul className="mt-4 space-y-2.5">
              {c.links.map(([label, to]) => (
                <li key={to}><Link to={to} className="text-sm text-ink-500 transition hover:text-brand-600">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <p className="text-[13px] font-semibold text-ink-900">Contact</p>
          <ul className="mt-4 space-y-3 text-sm text-ink-500">
            <li className="flex gap-2.5"><MapPin size={16} className="mt-0.5 shrink-0 text-brand-500" />{COLLEGE.campusAddress}</li>
            <li className="flex gap-2.5"><Phone size={16} className="mt-0.5 shrink-0 text-brand-500" />{COLLEGE.phone}<br />{COLLEGE.mobile}</li>
            <li className="flex gap-2.5"><Mail size={16} className="mt-0.5 shrink-0 text-brand-500" /><a href={`mailto:${COLLEGE.email}`} className="hover:text-brand-600">{COLLEGE.email}</a></li>
            <li className="flex gap-2.5"><Globe size={16} className="mt-0.5 shrink-0 text-brand-500" /><a href={COLLEGE.website} target="_blank" rel="noreferrer" className="hover:text-brand-600">prashantiinstitute.com</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ink-100 bg-brand-50/60">
        <div className="container-page flex flex-col items-center justify-between gap-2 py-6 text-xs text-ink-500 sm:flex-row">
          <p>© {new Date().getFullYear()} {COLLEGE.group}, {COLLEGE.city}. All rights reserved.</p>
          <p>{COLLEGE.portalName} · Built by Farhan Ahmad @ Zapprex </p>
        </div>
      </div>
    </footer>
  );
}
