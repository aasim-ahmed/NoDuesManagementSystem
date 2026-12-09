import { MapPin, Phone, Mail, GraduationCap, ArrowRight, Eye, Zap, Scale, UserPlus, Link2, ClipboardCheck, Send, Award, Lock, Users, Leaf, Route } from "lucide-react";
import { Button, LogoMark } from "../ui";
import { COLLEGE, DEPARTMENTS } from "../../lib/constants";

const VALUES = [
  { icon: Eye, title: "Transparent", text: "Students always know which item is pending and who needs to act." },
  { icon: Zap, title: "Fast", text: "What used to take a week of corridor walks now takes a few clicks." },
  { icon: Scale, title: "Accountable", text: "Every approval, rejection and remark is recorded and attributed." },
];

const JOURNEY = [
  { icon: UserPlus, title: "Student registers", text: "With roll number, branch, semester and section." },
  { icon: Link2, title: "Subjects link automatically", text: "From the classes faculty have added to their profile." },
  { icon: ClipboardCheck, title: "Faculty review each item", text: "Assignment, lab manual and presentation, per subject." },
  { icon: Send, title: "Student requests clearance", text: "Unlocked only when every item is approved." },
  { icon: Award, title: "HOD issues the certificate", text: "Numbered, dated and ready to print." },
];

const PRINCIPLES = [
  { icon: Lock, title: "Private by default", text: "Students see only their own records. Faculty see only the classes they teach. HODs see only their department." },
  { icon: Users, title: "Fair to everyone", text: "The same rules apply to every student, and every rejection comes with a reason." },
  { icon: Leaf, title: "Paperless", text: "No printed forms, no photocopies, nothing to lose at the end of the semester." },
];

export default function About() {
  return (
    <div className="bg-white pb-24 pt-32 sm:pt-40">
      <div className="container-page max-w-5xl">
        <div className="relative overflow-hidden rounded-3xl">
          <img src="/campus.webp" alt="PITS campus, Ujjain" className="h-72 w-full scale-105 object-cover blur-[2px] sm:h-96" />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-800/90 via-brand-600/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end gap-4 p-6 sm:p-10">
            <LogoMark className="h-16 w-16 ring-4 ring-white/50 sm:h-20 sm:w-20" />
            <div className="text-white">
              <p className="text-sm font-medium text-white/85">{COLLEGE.group}</p>
              <h2 className="font-display text-2xl font-semibold leading-tight sm:text-4xl">{COLLEGE.name}, {COLLEGE.city}</h2>
              <p className="mt-1 text-sm text-white/85">{COLLEGE.affiliation}</p>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-[1.4fr_1fr]">
          <div className="space-y-4 text-[16px] leading-relaxed text-ink-600">
            <p className="eyebrow">About PITS</p>
            <p>
              Prashanti Institute of Technology and Science is part of the Prashanti Group of Institutions, Ujjain. The group sees education as
              more than classrooms and textbooks — a journey of discovery, innovation and growth, where theory meets practice through
              hands-on learning, industry projects and exposure to emerging technologies.
            </p>
            <p>
              Its aim is to nurture creators, leaders and changemakers through value-driven, practical education — guided by the motto
              <span className="font-medium text-brand-600"> “{COLLEGE.motto}”</span>.
            </p>
          </div>
          <div className="card p-6">
            <p className="flex items-center gap-2 font-semibold"><GraduationCap size={18} className="text-brand-600" />Departments on this portal</p>
            <ul className="mt-4 space-y-2 text-sm text-ink-600">
              {DEPARTMENTS.map((d) => <li key={d} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />{d}</li>)}
            </ul>
            <div className="mt-5 space-y-2 border-t border-ink-100 pt-5 text-sm text-ink-500">
              <p className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-brand-500" />{COLLEGE.campusAddress}</p>
              <p className="flex gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-brand-500" />{COLLEGE.phone}</p>
              <p className="flex gap-2"><Mail size={15} className="mt-0.5 shrink-0 text-brand-500" />{COLLEGE.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page mt-24 max-w-3xl">
        <p className="eyebrow">About the portal</p>
        <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Dues Clearance for Students — ending the semester-end signature chase at PITS.</h1>
        <div className="mt-8 space-y-5 text-[17px] leading-relaxed text-ink-600">
          <p>
            Every semester, students spend days collecting signatures from each subject teacher and then the head of department,
            just to prove they've submitted their assignments, lab manuals and presentations.
          </p>
          <p>
            Dues Clearance for Students replaces that paper form with a shared, live record. Faculty mark each item as approved or rejected,
            students watch their status update in real time, and the HOD issues a numbered digital certificate once everything is clear.
          </p>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 sm:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="bg-white p-6">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500 text-white"><v.icon size={17} /></span>
              <p className="mt-4 font-semibold">{v.title}</p>
              <p className="mt-1.5 text-sm text-ink-500">{v.text}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="container-page mt-24 max-w-3xl">
        <p className="eyebrow">The journey of a request</p>
        <h2 className="mt-3 text-3xl font-semibold">From registration to certificate.</h2>
        <ol className="relative mt-10 space-y-8 before:absolute before:bottom-2 before:left-[19px] before:top-2 before:w-px before:bg-ink-200">
          {JOURNEY.map((j, i) => (
            <li key={j.title} className="relative flex gap-5">
              <span className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-4 ring-white ${i === JOURNEY.length - 1 ? "bg-brand-600 text-white" : "border border-ink-200 bg-white text-ink-700"}`}>
                <j.icon size={17} />
              </span>
              <div className="pt-1.5">
                <p className="font-medium text-ink-900">{j.title}</p>
                <p className="mt-0.5 text-sm text-ink-500">{j.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="container-page mt-24 max-w-3xl">
        <p className="eyebrow">Our principles</p>
        <div className="mt-6 space-y-4">
          {PRINCIPLES.map((p) => (
            <div key={p.title} className="flex gap-4 rounded-2xl border border-ink-200 p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100"><p.icon size={18} /></span>
              <div>
                <p className="font-semibold">{p.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-500">{p.text}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-wrap items-center gap-3">
          <Button to="/register" iconRight={ArrowRight}>Create an account</Button>
          <Button to="/services" variant="secondary" icon={Route}>See how it works</Button>
        </div>
      </div>
    </div>
  );
}
