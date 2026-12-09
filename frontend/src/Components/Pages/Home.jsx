import {
  ArrowRight, CheckCircle2, MapPin, Landmark, BadgeCheck, School, ClipboardCheck, GraduationCap, BookOpenCheck, Building2, BellRing, ShieldCheck, Zap,
  Award, Check, X, MonitorSmartphone, Search, Sparkles, Clock3, Route, FileX2, Footprints, LayoutDashboard,
} from "lucide-react";
import { Button, Progress, LogoMark } from "../ui";
import { useSession, DASHBOARD_PATH } from "../../lib/session";
import { ITEMS, COLLEGE } from "../../lib/constants";

const STATUS_STYLE = {
  Approved: "bg-emerald-50 text-emerald-600 ring-emerald-200",
  Pending: "bg-amber-50 text-amber-600 ring-amber-200",
  Rejected: "bg-red-50 text-red-600 ring-red-200",
};

function ProductPreview() {
  const subjects = [
    { name: "Data Structures", by: "Prof. A. Verma", items: ["Approved", "Approved", "Approved"] },
    { name: "Operating Systems", by: "Dr. S. Iyer", items: ["Approved", "Approved", "Pending"] },
    { name: "Computer Networks", by: "Prof. R. Khan", items: ["Approved", "Rejected", "Pending"] },
  ];
  return (
    <div className="relative">
      <div className="absolute -inset-x-8 -inset-y-10 -z-10 bg-[radial-gradient(50%_50%_at_50%_50%,rgba(245,134,52,.18),transparent)]" />
      <div className="rounded-2xl border border-ink-200 bg-white/90 p-2 shadow-lift backdrop-blur">
        <div className="flex items-center gap-1.5 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-ink-200" /><span className="h-2.5 w-2.5 rounded-full bg-ink-200" /><span className="h-2.5 w-2.5 rounded-full bg-ink-200" />
          <span className="ml-3 rounded-md bg-ink-100 px-2 py-0.5 text-[11px] text-ink-500">pits / dues-clearance</span>
        </div>
        <div className="rounded-xl border border-ink-100 bg-ink-50/60 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-ink-400">Semester 5 · Section A</p>
              <p className="mt-0.5 font-display text-lg font-semibold">Hello, Riya</p>
            </div>
            <div className="text-right">
              <p className="font-display text-2xl font-semibold">67%</p>
              <p className="text-[11px] text-ink-500">cleared</p>
            </div>
          </div>
          <Progress value={67} className="mt-3" />
          <div className="mt-4 space-y-2">
            {subjects.map((s) => (
              <div key={s.name} className="flex items-center justify-between rounded-lg border border-ink-100 bg-white px-3.5 py-2.5">
                <div>
                  <p className="text-[13px] font-medium">{s.name}</p>
                  <p className="text-[11px] text-ink-500">{s.by}</p>
                </div>
                <div className="flex gap-1.5">
                  {s.items.map((v, i) => {
                    const Icon = ITEMS[i].icon;
                    return (
                      <span key={i} title={`${ITEMS[i].label}: ${v}`} className={`flex h-7 w-7 items-center justify-center rounded-md ring-1 ring-inset ${STATUS_STYLE[v]}`}>
                        <Icon size={14} />
                      </span>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="absolute -bottom-6 -left-6 hidden w-64 rounded-xl border border-ink-200 bg-white p-3.5 shadow-lift sm:block">
        <div className="flex items-start gap-3">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-50 text-brand-600"><BellRing size={16} /></span>
          <div>
            <p className="text-[13px] font-medium">Lab manual approved</p>
            <p className="text-[11px] text-ink-500">Data Structures · by Prof. A. Verma</p>
          </div>
        </div>
      </div>
    </div>
  );
}

const BEFORE = [
  "Printed form passed between every subject teacher",
  "Hours waiting outside staff rooms for signatures",
  "No idea which signature is still missing",
  "Lost forms mean starting over",
];
const AFTER = [
  "One live dashboard per student",
  "Faculty approve from their desk in one click",
  "Every pending item is visible at a glance",
  "A numbered digital certificate at the end",
];

const STEPS = [
  { icon: BookOpenCheck, title: "Faculty add their classes", text: "Each teacher lists the semester, section and subjects they teach. Students in those classes are linked automatically." },
  { icon: ClipboardCheck, title: "Submissions get reviewed", text: "Assignments, lab manuals and presentations are approved or rejected per student, and the student is notified instantly." },
  { icon: Award, title: "HOD issues clearance", text: "When everything is approved, the student requests clearance and the HOD issues a numbered digital certificate." },
];

const ROLES = [
  { icon: GraduationCap, title: "Students", text: "Know exactly where you stand.", points: ["Live status for every subject", "Request clearance in one tap", "Print or save your certificate"] },
  { icon: BookOpenCheck, title: "Faculty", text: "Review a whole class in minutes.", points: ["Every class you teach, in one view", "Approve, reject or bulk-approve", "Search students by name or roll no."] },
  { icon: Building2, title: "Heads of Department", text: "See the whole department at once.", points: ["Progress for every student", "Approve or reject with remarks", "Issue certificates directly"] },
];

const FEATURES = [
  { icon: Zap, title: "Instant updates", text: "Every approval shows on the student's dashboard the moment it's made." },
  { icon: BellRing, title: "Notifications", text: "Students and HODs are told when something changes or needs action." },
  { icon: Award, title: "Digital certificate", text: "A numbered, printable certificate replaces the paper form." },
  { icon: ShieldCheck, title: "Secure by role", text: "Signed sessions ensure each person sees only what they should." },
  { icon: Search, title: "Search and filter", text: "Find any student by name or roll number and filter by status." },
  { icon: MonitorSmartphone, title: "Works anywhere", text: "Designed for phones, tablets and desktops. Nothing to install." },
];

export default function Home() {
  const session = useSession();
  const primary = session ? { to: DASHBOARD_PATH[session.role], label: "Open dashboard", icon: LayoutDashboard } : { to: "/register", label: "Get started", icon: ArrowRight };

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="relative isolate overflow-hidden pt-32 sm:pt-40">
        <div className="absolute inset-0 -z-10 overflow-hidden">
          <img src="/campus.webp" alt="Prashanti Institute of Technology and Science campus, Ujjain" className="h-full w-full scale-105 object-cover object-center blur-[2px]" />
          <div className="absolute inset-0 bg-white/80 lg:bg-white/0 lg:bg-gradient-to-r lg:from-white/95 lg:via-white/75 lg:to-white/10" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent" />
        </div>
        <div className="container-page grid items-center gap-16 pb-24 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-2 rounded-full border border-ink-200 bg-white px-3 py-1 text-xs font-medium text-ink-600 shadow-soft">
              <Sparkles size={13} className="text-brand-600" />{COLLEGE.name}, {COLLEGE.city}
            </span>
            <h1 className="mt-6 font-display text-[42px] font-semibold leading-[1.05] tracking-tight text-ink-900 sm:text-6xl">
              Dues clearance,<br />done in days — <span className="text-brand-500">not weeks.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink-600">
              Dues Clearance for Students — the official clearance portal of PITS. Students track every subject, faculty approve with a click, and the HOD issues a digital certificate. No forms, no queues, no signature chase.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Button to={primary.to} size="lg" iconRight={primary.icon}>{primary.label}</Button>
              {!session && <Button to="/services" size="lg" variant="secondary" icon={Route}>See how it works</Button>}
            </div>
            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-ink-500">
              {[[ShieldCheck, "Role-based access"], [MonitorSmartphone, "Works on any device"], [FileX2, "Zero paperwork"]].map(([Icon, t]) => (
                <span key={t} className="inline-flex items-center gap-1.5"><Icon size={15} className="text-brand-600" />{t}</span>
              ))}
            </div>
          </div>
          <ProductPreview />
        </div>
      </section>

      {/* About the college */}
      <section className="bg-gradient-to-r from-brand-500 to-brand-600 py-10 text-white">
        <div className="container-page grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Landmark, "Affiliated to RGPV", "Rajiv Gandhi Proudyogiki Vishwavidyalaya, Bhopal"],
            [BadgeCheck, "Approved by AICTE", "All India Council for Technical Education"],
            [School, "5 B.Tech branches", "CSE, AI & DS, EC, Mechanical and Civil"],
            [MapPin, "Ujjain campus", "Indore Road, Gram Gangedi"],
          ].map(([Icon, t, d]) => (
            <div key={t} className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-600"><Icon size={19} /></span>
              <div><p className="font-semibold">{t}</p><p className="mt-0.5 text-sm text-white/85">{d}</p></div>
            </div>
          ))}
        </div>
      </section>

      {/* What gets tracked */}
      <section className="border-y border-ink-100 bg-ink-50/60 py-14">
        <div className="container-page grid gap-8 md:grid-cols-[1fr_2fr] md:items-center">
          <div>
            <p className="eyebrow">What gets tracked</p>
            <h2 className="mt-2 text-2xl font-semibold">Three requirements, every subject.</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {ITEMS.map((it) => (
              <div key={it.key} className="flex items-start gap-3 rounded-xl border border-ink-200 bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white"><it.icon size={17} /></span>
                <div>
                  <p className="text-sm font-semibold">{it.label}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-500">{it.hint}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Before / after */}
      <section className="py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Why go paperless</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">The paper form, replaced.</h2>
            <p className="mt-4 text-ink-500">The same approvals PITS already requires. Just without the walking, waiting and lost paperwork.</p>
          </div>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-ink-200 bg-ink-50/60 p-7">
              <div className="flex items-center gap-2.5 text-ink-500"><Footprints size={18} /><p className="font-medium">The old way</p></div>
              <ul className="mt-5 space-y-3.5">
                {BEFORE.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-sm text-ink-500">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink-200 text-ink-500"><X size={12} strokeWidth={3} /></span>{t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-brand-600 bg-gradient-to-br from-brand-500 to-brand-600 p-7 text-white shadow-lift">
              <div className="flex items-center gap-2.5"><LogoMark className="h-7 w-7" /><p className="font-medium">With Dues Clearance for Students</p></div>
              <ul className="mt-5 space-y-3.5">
                {AFTER.map((t) => (
                  <li key={t} className="flex items-start gap-3 text-sm text-white">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-brand-600"><Check size={12} strokeWidth={3} /></span>{t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Steps */}
      <section className="border-t border-ink-100 bg-ink-50/60 py-24">
        <div className="container-page">
          <p className="eyebrow">How it works</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold sm:text-4xl">Three steps from pending to cleared.</h2>
          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-ink-200 bg-ink-200 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <div key={s.title} className="bg-white p-8">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white"><s.icon size={18} /></span>
                  <span className="font-display text-sm text-ink-300">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{s.text}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 flex items-center gap-2 text-sm text-ink-500">
            <Clock3 size={15} />Most classes can be cleared in a single sitting once submissions are in.
          </div>
        </div>
      </section>

      {/* Roles + features */}
      <section className="py-24">
        <div className="container-page">
          <div className="max-w-2xl">
            <p className="eyebrow">Built for everyone involved</p>
            <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">A focused view for every role.</h2>
          </div>
          <div className="mt-14 grid gap-5 md:grid-cols-3">
            {ROLES.map((r) => (
              <div key={r.title} className="card p-7 transition hover:-translate-y-0.5 hover:shadow-lift">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-ink-200 bg-ink-50 text-ink-700"><r.icon size={20} /></span>
                <h3 className="mt-5 text-lg font-semibold">{r.title}</h3>
                <p className="mt-1 text-sm text-ink-500">{r.text}</p>
                <ul className="mt-5 space-y-2.5 border-t border-ink-100 pt-5">
                  {r.points.map((p) => <li key={p} className="flex items-center gap-2 text-sm text-ink-600"><CheckCircle2 size={15} className="shrink-0 text-brand-600" />{p}</li>)}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-20 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 ring-1 ring-brand-100"><f.icon size={18} /></span>
                <div>
                  <h3 className="text-[15px] font-semibold">{f.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-500">{f.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="container-page">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-500 to-brand-700 px-8 py-16 text-center sm:px-16">
            <div className="absolute inset-0 bg-[radial-gradient(40%_60%_at_50%_0%,rgba(255,255,255,.25),transparent)]" />
            <div className="relative">
              <LogoMark className="mx-auto h-16 w-16 ring-4 ring-white/40 shadow-lg" />
              <h2 className="mx-auto mt-6 max-w-xl text-3xl font-semibold text-white sm:text-4xl">Ready to clear your dues?</h2>
              <p className="mx-auto mt-4 max-w-md text-white/90">Create your account in under a minute and see exactly what's left before semester end.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Button to={primary.to} size="lg" className="!bg-white !text-brand-700 hover:!bg-brand-50" iconRight={primary.icon}>{primary.label}</Button>
                {!session && <Button to="/login" size="lg" className="!border !border-white/50 !bg-transparent !text-white hover:!bg-white/10">Sign in</Button>}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
