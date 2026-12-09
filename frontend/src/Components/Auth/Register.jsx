import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArrowRight, Mail, Phone, IdCard, BadgeCheck, UserRound } from "lucide-react";
import { toast } from "react-toastify";
import AuthLayout from "../Layout/AuthLayout";
import RoleSwitch from "./RoleSwitch";
import { Button, Input, PasswordInput, Select } from "../ui";
import api, { errorMessage } from "../../lib/api";
import { setSession, DASHBOARD_PATH } from "../../lib/session";
import { DEPARTMENTS, YEARS, SECTIONS, SEMESTERS } from "../../lib/constants";

const EMPTY = {
  firstName: "", lastName: "", fullName: "", email: "", password: "", confirmPassword: "",
  rollNumber: "", branch: "", year: "", section: "", semester: "", phoneNumber: "", dateOfBirth: "",
  department: "", employeeId: "", agree: false,
};

function validate(role, f) {
  const e = {};
  const req = (k, msg) => { if (!String(f[k] ?? "").trim()) e[k] = msg; };
  if (role === "hod") req("fullName", "Full name is required");
  else { req("firstName", "Required"); req("lastName", "Required"); }
  if (!/^\S+@\S+\.\S+$/.test(f.email)) e.email = "Enter a valid email";
  if (f.password.length < 8) e.password = "At least 8 characters";
  if (f.password !== f.confirmPassword) e.confirmPassword = "Passwords do not match";
  if (role === "student") {
    req("rollNumber", "Roll number is required"); req("branch", "Select your branch"); req("year", "Required");
    req("section", "Required"); req("semester", "Required"); req("dateOfBirth", "Required");
  } else {
    req("department", "Select a department"); req("employeeId", "Employee ID is required");
  }
  if (role !== "faculty" && !/^\d{10}$/.test(f.phoneNumber)) e.phoneNumber = "Enter a 10-digit number";
  if (!f.agree) e.agree = "Please accept to continue";
  return e;
}

export default function Register({ role: fixedRole }) {
  const [params] = useSearchParams();
  const [role, setRole] = useState(fixedRole || params.get("role") || "student");
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const bind = (name) => ({
    name, value: f[name], error: errors[name],
    onChange: (e) => { setF({ ...f, [name]: e.target.value }); if (errors[name]) setErrors({ ...errors, [name]: "" }); },
  });

  const submit = async (e) => {
    e.preventDefault();
    const errs = validate(role, f);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      let endpoint, payload;
      if (role === "student") {
        endpoint = "Student/register";
        payload = { firstName: f.firstName, lastName: f.lastName, email: f.email, password: f.password, rollNumber: f.rollNumber,
          branch: f.branch, year: f.year, section: f.section, semester: f.semester, phoneNumber: f.phoneNumber, dateOfBirth: f.dateOfBirth };
      } else if (role === "faculty") {
        endpoint = "Faculty/register";
        payload = { firstName: f.firstName, lastName: f.lastName, email: f.email, password: f.password, department: f.department, employeeId: f.employeeId };
      } else {
        endpoint = "Hod/register";
        payload = { fullName: f.fullName, email: f.email, password: f.password, department: f.department, employeeId: f.employeeId, phonenumber: f.phoneNumber };
      }
      const { data } = await api.post(endpoint, payload);
      setSession(role, data.token, data.user || data.faculty);
      toast.success("Account created");
      navigate(role === "faculty" ? "/completefacultyprofile" : DASHBOARD_PATH[role], { replace: true });
    } catch (err) {
      toast.error(errorMessage(err, "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout wide title="Create your account" subtitle="Takes less than a minute. Choose the role that matches you; you can't change it later.">
      <RoleSwitch value={role} onChange={(r) => { setRole(r); setErrors({}); }} />
      <form onSubmit={submit} noValidate className="mt-6 space-y-4">
        {role === "hod" ? (
          <Input label="Full name" icon={UserRound} placeholder="Dr. Priya Nair" autoComplete="name" {...bind("fullName")} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="First name" autoComplete="given-name" {...bind("firstName")} />
            <Input label="Last name" autoComplete="family-name" {...bind("lastName")} />
          </div>
        )}
        <Input label="Email" icon={Mail} type="email" autoComplete="email" placeholder="you@prashantiinstitute.com" {...bind("email")} />

        {role === "student" ? (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Roll number" icon={IdCard} placeholder="0832CS211001" {...bind("rollNumber")} />
              <Select label="Branch" placeholder="Select branch" options={DEPARTMENTS} {...bind("branch")} />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Select label="Year" placeholder="—" options={YEARS} {...bind("year")} />
              <Select label="Semester" placeholder="—" options={SEMESTERS} {...bind("semester")} />
              <Select label="Section" placeholder="—" options={SECTIONS} {...bind("section")} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Phone" icon={Phone} inputMode="numeric" maxLength={10} placeholder="10-digit mobile" {...bind("phoneNumber")} />
              <Input label="Date of birth" hint="Used to verify you if you forget your password" type="date" {...bind("dateOfBirth")} />
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Department" placeholder="Select department" options={DEPARTMENTS} {...bind("department")} />
            <Input label="Employee ID" icon={BadgeCheck} {...bind("employeeId")} />
            {role === "hod" && <Input label="Phone" icon={Phone} inputMode="numeric" maxLength={10} placeholder="10-digit mobile" {...bind("phoneNumber")} className="sm:col-span-2" />}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <PasswordInput autoComplete="new-password" hint="Minimum 8 characters" {...bind("password")} />
          <PasswordInput label="Confirm password" autoComplete="new-password" {...bind("confirmPassword")} name="confirmPassword" />
        </div>

        <label className="flex items-start gap-2.5 pt-1 text-sm text-ink-600">
          <input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })}
            className="mt-0.5 h-4 w-4 rounded border-ink-300 accent-brand-600" />
          <span>I confirm these details are accurate and belong to me.</span>
        </label>
        {errors.agree && <p className="-mt-2 text-xs text-red-600">{errors.agree}</p>}

        <Button type="submit" size="lg" className="w-full" loading={loading} iconRight={ArrowRight}>Create account</Button>
      </form>
      <p className="mt-8 text-center text-sm text-ink-500">
        Already registered?{" "}
        <Link to={`/login?role=${role}`} className="font-medium text-ink-900 underline-offset-4 hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
}
