import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, IdCard, BadgeCheck, Mail, CalendarDays, ShieldQuestion } from "lucide-react";
import { toast } from "react-toastify";
import AuthLayout from "../Layout/AuthLayout";
import RoleSwitch from "./RoleSwitch";
import { Button, Input, PasswordInput } from "../ui";
import api, { errorMessage } from "../../lib/api";

const CFG = {
  student: { endpoint: "Student/resetPassword", idField: "rollNumber", idLabel: "Roll number", icon: IdCard },
  faculty: { endpoint: "Faculty/resetPassword", idField: "employeeId", idLabel: "Employee ID", icon: BadgeCheck },
  hod: { endpoint: "Hod/resetPassword", idField: "employeeId", idLabel: "Employee ID", icon: BadgeCheck },
};

export default function ForgotPassword() {
  const [params] = useSearchParams();
  const [role, setRole] = useState(params.get("role") || "student");
  const [f, setF] = useState({ id: "", email: "", dateOfBirth: "", newPassword: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const cfg = CFG[role];
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.newPassword.length < 8) return setError("New password must be at least 8 characters");
    if (f.newPassword !== f.confirm) return setError("Passwords do not match");
    setLoading(true);
    try {
      await api.post(cfg.endpoint, { [cfg.idField]: f.id, email: f.email, dateOfBirth: f.dateOfBirth, newPassword: f.newPassword });
      toast.success("Password reset. Please sign in.");
      navigate(`/login?role=${role}`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Reset password" subtitle="Verify your identity with the details you registered with.">
      <RoleSwitch value={role} onChange={(r) => { setRole(r); setError(""); }} />
      <div className="mt-5 flex gap-3 rounded-xl border border-ink-200 bg-ink-50/60 p-3.5 text-xs leading-relaxed text-ink-600">
        <ShieldQuestion size={16} className="mt-0.5 shrink-0 text-ink-500" />
        <p>We'll confirm it's you by matching these details with your account{role === "student" ? ", including your date of birth" : ""}. Then you can choose a new password straight away.</p>
      </div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        <Input label={cfg.idLabel} icon={cfg.icon} required value={f.id} onChange={set("id")} name="id" />
        <Input label="Registered email" icon={Mail} type="email" required value={f.email} onChange={set("email")} name="email" />
        {role === "student" && <Input label="Date of birth" icon={CalendarDays} type="date" required value={f.dateOfBirth} onChange={set("dateOfBirth")} name="dob" />}
        <PasswordInput label="New password" name="newPassword" required value={f.newPassword} onChange={set("newPassword")} autoComplete="new-password" />
        <PasswordInput label="Confirm new password" name="confirm" required value={f.confirm} onChange={set("confirm")} autoComplete="new-password" />
        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading}>Reset password</Button>
      </form>
      <Link to={`/login?role=${role}`} className="mt-8 inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-brand-600">
        <ArrowLeft size={14} />Back to sign in
      </Link>
    </AuthLayout>
  );
}
