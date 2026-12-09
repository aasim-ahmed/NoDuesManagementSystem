import { GraduationCap, BookOpenCheck, Building2, Info } from "lucide-react";

export const ROLES = [
  { value: "student", label: "Student", icon: GraduationCap, hint: "Track your subjects and request clearance." },
  { value: "faculty", label: "Faculty", icon: BookOpenCheck, hint: "Review submissions for the classes you teach." },
  { value: "hod", label: "HOD", icon: Building2, hint: "Approve clearance for your whole department." },
];

export default function RoleSwitch({ value, onChange }) {
  const current = ROLES.find((r) => r.value === value);
  return (
    <div>
    <div className="grid grid-cols-3 gap-1 rounded-xl border border-ink-200 bg-ink-50 p-1" role="tablist">
      {ROLES.map(({ value: v, label, icon: Icon }) => (
        <button key={v} type="button" role="tab" aria-selected={value === v} onClick={() => onChange(v)}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[13px] font-medium transition ${value === v ? "bg-brand-600 text-white shadow-sm" : "text-ink-500 hover:text-brand-600"}`}>
          <Icon size={15} />{label}
        </button>
      ))}
    </div>
    {current && (
      <p className="mt-2.5 flex items-center gap-1.5 text-xs text-ink-500"><Info size={13} className="shrink-0" />{current.hint}</p>
    )}
    </div>
  );
}
