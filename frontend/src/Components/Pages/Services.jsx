import {
  GraduationCap, BookOpenCheck, Building2, ArrowRight, UserPlus, LayoutDashboard, Send, Award, UserCog, ListPlus,
  ClipboardCheck, CheckCheck, BarChart3, MessageSquareWarning, Stamp, IdCard, CalendarDays, Hash, Mail, Layers,
  HelpCircle, LifeBuoy, KeyRound, Plus,
} from "lucide-react";
import { Button } from "../ui";

const GUIDES = [
  {
    icon: GraduationCap, role: "student", title: "For students",
    need: [[IdCard, "Roll number"], [Layers, "Branch, semester and section"], [CalendarDays, "Date of birth"], [Mail, "College email"]],
    steps: [
      [UserPlus, "Register with your roll number, branch, semester and section."],
      [LayoutDashboard, "Open your dashboard to see every subject and its three requirements."],
      [Send, "Once every item is approved, click “Request clearance”."],
      [Award, "Download or print your certificate after the HOD approves it."],
    ],
  },
  {
    icon: BookOpenCheck, role: "faculty", title: "For faculty",
    need: [[Hash, "Employee ID"], [Building2, "Department"], [Layers, "Semesters, sections and subjects you teach"]],
    steps: [
      [UserCog, "Register and complete your profile with a photo and details."],
      [ListPlus, "Add each class you teach: semester, section and subject."],
      [ClipboardCheck, "Approve or reject each student's assignment, lab manual and presentation."],
      [CheckCheck, "Use “Approve all pending” to clear a whole class at once."],
    ],
  },
  {
    icon: Building2, role: "hod", title: "For heads of department",
    need: [[Hash, "Employee ID"], [Building2, "Your department (one HOD each)"], [Mail, "Official email"]],
    steps: [
      [UserPlus, "Register for your department."],
      [BarChart3, "Track department-wide progress on the All students tab."],
      [MessageSquareWarning, "Approve requests, or reject them with a remark the student will see."],
      [Stamp, "Issue clearance directly to any student who is fully approved."],
    ],
  },
];

const FAQ = [
  ["Why don't I see any subjects?", "Subjects appear once faculty add your semester and section to their profile. Check that your semester and section are correct on your profile page."],
  ["One of my items was rejected. What now?", "Talk to the subject teacher, resubmit the work, and ask them to update the status. Your dashboard updates as soon as they do."],
  ["I forgot my password.", "Use “Forgot password” on the sign-in page. You'll verify with your login ID and registered email (and date of birth for students)."],
  ["Can a rejected clearance request be resubmitted?", "Yes. Fix the issue mentioned in the HOD's remark and request clearance again from your dashboard."],
  ["I moved to a new semester. What should I do?", "Update your semester and section from My profile. Your dashboard will then show the subjects for your new class."],
  ["Is the certificate official?", "Each certificate carries a unique number, the issue date and the approving HOD's name. Print it or save it as a PDF from the certificate page."],
];

export default function Services() {
  return (
    <div className="bg-white pb-24 pt-32 sm:pt-40">
      <div className="container-page">
        <div className="max-w-2xl">
          <p className="eyebrow">How it works</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">A short guide for every role.</h1>
          <p className="mt-5 text-lg text-ink-500">What you'll need, and every step from registration to a cleared certificate.</p>
        </div>

        <div className="mt-14 grid gap-5 lg:grid-cols-3">
          {GUIDES.map((g) => (
            <div key={g.title} className="card flex flex-col p-7">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-500 text-white"><g.icon size={20} /></span>
              <h2 className="mt-5 text-lg font-semibold">{g.title}</h2>

              <p className="mt-5 text-xs font-medium uppercase tracking-wider text-ink-400">You'll need</p>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {g.need.map(([Icon, t]) => (
                  <li key={t} className="inline-flex items-center gap-1.5 rounded-md bg-ink-50 px-2 py-1 text-xs text-ink-600 ring-1 ring-inset ring-ink-200"><Icon size={12} />{t}</li>
                ))}
              </ul>

              <p className="mt-6 text-xs font-medium uppercase tracking-wider text-ink-400">Steps</p>
              <ol className="mt-3 flex-1 space-y-4">
                {g.steps.map(([Icon, s]) => (
                  <li key={s} className="flex gap-3 text-sm text-ink-600">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-ink-200 text-ink-500"><Icon size={14} /></span>
                    <span className="pt-1">{s}</span>
                  </li>
                ))}
              </ol>
              <Button to={`/register?role=${g.role}`} variant="secondary" className="mt-7 w-full" iconRight={ArrowRight}>Get started</Button>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-24 grid max-w-5xl gap-10 lg:grid-cols-[1fr_2fr]">
          <div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink-100 text-ink-700"><HelpCircle size={18} /></span>
            <h2 className="mt-4 text-2xl font-semibold">Frequently asked questions</h2>
            <p className="mt-2 text-sm text-ink-500">Quick answers to what students and staff ask most.</p>
            <div className="mt-8 rounded-2xl border border-ink-200 bg-ink-50/60 p-5">
              <div className="flex items-center gap-2 font-medium"><LifeBuoy size={16} />Still stuck?</div>
              <p className="mt-1.5 text-sm text-ink-500">Locked out of your account? Reset your password yourself, or contact your department office.</p>
              <Button to="/forgot-password" size="sm" variant="secondary" icon={KeyRound} className="mt-4">Reset password</Button>
            </div>
          </div>
          <div className="divide-y divide-ink-200 border-y border-ink-200">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink-900">
                  {q}<Plus size={18} className="shrink-0 text-ink-400 transition group-open:rotate-45" />
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-ink-500">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
