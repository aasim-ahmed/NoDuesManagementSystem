import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, IdCard, BadgeCheck, ShieldCheck } from "lucide-react";
import { toast } from "react-toastify";
import AuthLayout from "../Layout/AuthLayout";
import RoleSwitch from "./RoleSwitch";
import { Button, Input, PasswordInput } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { setSession, DASHBOARD_PATH } from "../../lib/session";

const CONFIG = {
  student: { endpoint: "Student/login", idField: "rollNumber", idLabel: "Roll number", placeholder: "e.g. 0832CS211001", icon: IdCard },
  faculty: { endpoint: "Faculty/login", idField: "employeeId", idLabel: "Employee ID", placeholder: "e.g. FAC1024", icon: BadgeCheck },
  hod: { endpoint: "Hod/login", idField: "employeeId", idLabel: "Employee ID", placeholder: "e.g. HOD001", icon: BadgeCheck },
};

export default function Login({ role: fixedRole }) {
  const [params] = useSearchParams();
  const [role, setRole] = useState(fixedRole || params.get("role") || "student");
  const [form, setForm] = useState({ id: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const cfg = CONFIG[role] || CONFIG.student;

  useEffect(() => {
    if (params.get("expired")) toast.info("Your session expired. Please sign in again.");
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post(cfg.endpoint, { [cfg.idField]: form.id.trim(), password: form.password });
      setSession(role, data.token, data.user || data.faculty);
      const user = data.user || data.faculty;
      const next = params.get("next");
      if (role === "faculty" && !(user.teachingDetails?.length)) navigate("/completefacultyprofile");
      else navigate(next && next.startsWith("/") ? next : DASHBOARD_PATH[role], { replace: true });
      toast.success("Welcome back");
    } catch (err) {
      setError(errorMessage(err, "Unable to sign in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to check your dues, review submissions or approve clearance.">
      <RoleSwitch value={role} onChange={(r) => { setRole(r); setError(""); }} />
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Input label={cfg.idLabel} icon={cfg.icon} name="id" autoComplete="username" placeholder={cfg.placeholder} required
          value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} />
        <div>
          <PasswordInput autoComplete="current-password" placeholder="••••••••" required
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <div className="mt-2 text-right">
            <Link to={`/forgot-password?role=${role}`} className="text-xs font-medium text-ink-500 hover:text-brand-600">Forgot password?</Link>
          </div>
        </div>
        {error && <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{error}</p>}
        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>Sign in</Button>
        <p className="flex items-center justify-center gap-1.5 text-xs text-ink-400"><ShieldCheck size={13} />Secure sign-in · stays signed in for 30 days</p>
      </form>
      <p className="mt-8 text-center text-sm text-ink-500">
        New here?{" "}
        <Link to={`/register?role=${role}`} className="font-medium text-ink-900 underline-offset-4 hover:underline">Create an account</Link>
      </p>
    </AuthLayout>
  );
}
